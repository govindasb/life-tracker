package com.govindasb.lifetracker.diary.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.govindasb.lifetracker.diary.dto.CalendarEventDto;
import com.govindasb.lifetracker.diary.dto.GoogleCalendarStatusDto;
import com.govindasb.lifetracker.diary.entity.GoogleOAuthToken;
import com.govindasb.lifetracker.diary.repository.GoogleOAuthTokenRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class GoogleCalendarService {

    private static final Logger log = LoggerFactory.getLogger(GoogleCalendarService.class);
    private static final String READONLY_SCOPE = "https://www.googleapis.com/auth/calendar.readonly";

    private final GoogleOAuthTokenRepository tokenRepository;
    private final RestClient restClient;
    private final String clientId;
    private final String clientSecret;
    private final String redirectUri;
    private final String frontendUrl;

    public GoogleCalendarService(
            GoogleOAuthTokenRepository tokenRepository,
            @Value("${app.google-calendar.client-id:}") String clientId,
            @Value("${app.google-calendar.client-secret:}") String clientSecret,
            @Value("${app.google-calendar.redirect-uri:http://localhost:8081/api/integrations/google-calendar/callback}") String redirectUri,
            @Value("${app.google-calendar.frontend-url:http://localhost:5173}") String frontendUrl
    ) {
        this.tokenRepository = tokenRepository;
        this.restClient = RestClient.create();
        this.clientId = clientId == null ? "" : clientId.trim();
        this.clientSecret = clientSecret == null ? "" : clientSecret.trim();
        this.redirectUri = redirectUri == null ? "" : redirectUri.trim();
        this.frontendUrl = frontendUrl == null ? "http://localhost:5173" : frontendUrl.trim();
    }

    public boolean isConfigured() {
        return !clientId.isBlank() && !clientSecret.isBlank();
    }

    public String getFrontendUrl() {
        return frontendUrl;
    }

    @Transactional(readOnly = true)
    public GoogleCalendarStatusDto getStatus() {
        if (!isConfigured()) {
            return new GoogleCalendarStatusDto(
                    false,
                    false,
                    null,
                    "Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env to enable read-only Google Calendar sync."
            );
        }

        boolean connected = tokenRepository.existsById(GoogleOAuthToken.PROVIDER_GOOGLE_CALENDAR);
        return new GoogleCalendarStatusDto(
                true,
                connected,
                buildAuthorizationUrl(),
                connected ? "Connected (read-only)" : "Ready to connect"
        );
    }

    public String buildAuthorizationUrl() {
        if (!isConfigured()) {
            return null;
        }
        return UriComponentsBuilder.fromUriString("https://accounts.google.com/o/oauth2/v2/auth")
                .queryParam("client_id", clientId)
                .queryParam("redirect_uri", redirectUri)
                .queryParam("response_type", "code")
                .queryParam("scope", READONLY_SCOPE)
                .queryParam("access_type", "offline")
                .queryParam("prompt", "consent")
                .build()
                .encode()
                .toUriString();
    }

    @Transactional
    public void handleAuthorizationCode(String code) {
        if (!isConfigured()) {
            throw new IllegalStateException("Google Calendar OAuth credentials are not configured.");
        }

        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("code", code);
        form.add("client_id", clientId);
        form.add("client_secret", clientSecret);
        form.add("redirect_uri", redirectUri);
        form.add("grant_type", "authorization_code");

        JsonNode response = restClient.post()
                .uri("https://oauth2.googleapis.com/token")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(form)
                .retrieve()
                .body(JsonNode.class);

        if (response == null || !response.hasNonNull("access_token")) {
            throw new IllegalStateException("Google OAuth token exchange did not return an access_token.");
        }

        String accessToken = response.get("access_token").asText();
        long expiresIn = response.path("expires_in").asLong(3600);
        String newRefreshToken = response.hasNonNull("refresh_token") ? response.get("refresh_token").asText() : null;

        GoogleOAuthToken token = tokenRepository.findById(GoogleOAuthToken.PROVIDER_GOOGLE_CALENDAR)
                .orElseGet(() -> new GoogleOAuthToken(
                        GoogleOAuthToken.PROVIDER_GOOGLE_CALENDAR,
                        accessToken,
                        newRefreshToken,
                        Instant.now().plusSeconds(expiresIn)
                ));

        token.setAccessToken(accessToken);
        if (newRefreshToken != null && !newRefreshToken.isBlank()) {
            token.setRefreshToken(newRefreshToken);
        }
        token.setExpiresAt(Instant.now().plusSeconds(expiresIn));
        tokenRepository.save(token);
    }

    @Transactional
    public void disconnect() {
        tokenRepository.deleteById(GoogleOAuthToken.PROVIDER_GOOGLE_CALENDAR);
    }

    @Transactional
    public List<CalendarEventDto> listEventsForDate(LocalDate date) {
        if (!isConfigured()) {
            return List.of();
        }

        Optional<GoogleOAuthToken> tokenOpt = tokenRepository.findById(GoogleOAuthToken.PROVIDER_GOOGLE_CALENDAR);
        if (tokenOpt.isEmpty()) {
            return List.of();
        }

        GoogleOAuthToken token = tokenOpt.get();
        String accessToken = resolveValidAccessToken(token);
        if (accessToken == null) {
            return List.of();
        }

        try {
            ZoneId zone = ZoneId.systemDefault();
            ZonedDateTime dayStart = date.atStartOfDay(zone);
            ZonedDateTime dayEnd = date.plusDays(1).atStartOfDay(zone);

            String url = UriComponentsBuilder.fromUriString("https://www.googleapis.com/calendar/v3/calendars/primary/events")
                    .queryParam("timeMin", dayStart.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME))
                    .queryParam("timeMax", dayEnd.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME))
                    .queryParam("singleEvents", "true")
                    .queryParam("orderBy", "startTime")
                    .queryParam("maxResults", "50")
                    .build()
                    .encode()
                    .toUriString();

            JsonNode payload = restClient.get()
                    .uri(url)
                    .header("Authorization", "Bearer " + accessToken)
                    .retrieve()
                    .body(JsonNode.class);

            if (payload == null || !payload.has("items") || !payload.get("items").isArray()) {
                return List.of();
            }

            List<CalendarEventDto> events = new ArrayList<>();
            for (JsonNode item : payload.get("items")) {
                if ("cancelled".equalsIgnoreCase(item.path("status").asText())) {
                    continue;
                }
                String id = item.path("id").asText("");
                String summary = item.path("summary").asText("(No title)");
                String location = item.hasNonNull("location") ? item.get("location").asText() : null;
                String htmlLink = item.hasNonNull("htmlLink") ? item.get("htmlLink").asText() : null;

                JsonNode startNode = item.path("start");
                JsonNode endNode = item.path("end");
                boolean allDay = startNode.hasNonNull("date") && !startNode.hasNonNull("dateTime");

                String startTime = allDay ? null : formatEventClockTime(startNode.path("dateTime").asText(null));
                String endTime = allDay ? null : formatEventClockTime(endNode.path("dateTime").asText(null));

                events.add(new CalendarEventDto(id, summary, startTime, endTime, allDay, location, htmlLink));
            }
            return events;
        } catch (Exception ex) {
            log.warn("Failed to load Google Calendar events for {}: {}", date, ex.getMessage());
            return List.of();
        }
    }

    private String resolveValidAccessToken(GoogleOAuthToken token) {
        if (token.getExpiresAt().isAfter(Instant.now().plusSeconds(60))) {
            return token.getAccessToken();
        }
        if (token.getRefreshToken() == null || token.getRefreshToken().isBlank()) {
            return null;
        }

        try {
            MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
            form.add("client_id", clientId);
            form.add("client_secret", clientSecret);
            form.add("refresh_token", token.getRefreshToken());
            form.add("grant_type", "refresh_token");

            JsonNode refreshed = restClient.post()
                    .uri("https://oauth2.googleapis.com/token")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(JsonNode.class);

            if (refreshed != null && refreshed.hasNonNull("access_token")) {
                String nextAccess = refreshed.get("access_token").asText();
                long expiresIn = refreshed.path("expires_in").asLong(3600);
                token.setAccessToken(nextAccess);
                token.setExpiresAt(Instant.now().plusSeconds(expiresIn));
                tokenRepository.save(token);
                return nextAccess;
            }
        } catch (Exception ex) {
            log.warn("Failed to refresh Google Calendar access token: {}", ex.getMessage());
        }
        return null;
    }

    private String formatEventClockTime(String isoDateTime) {
        if (isoDateTime == null || isoDateTime.isBlank()) {
            return null;
        }
        try {
            OffsetDateTime odt = OffsetDateTime.parse(isoDateTime);
            return odt.atZoneSameInstant(ZoneId.systemDefault())
                    .toLocalTime()
                    .format(DateTimeFormatter.ofPattern("HH:mm"));
        } catch (Exception ignored) {
            return isoDateTime;
        }
    }
}
