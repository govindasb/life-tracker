package com.govindasb.lifetracker.food.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.govindasb.lifetracker.food.dto.EstimateCaloriesRequest;
import com.govindasb.lifetracker.food.dto.EstimateCaloriesResponse;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.RoundingMode;
import java.util.List;
import java.util.Map;

@Service
public class GeminiCalorieEstimator {

    private final String apiKey;
    private final String model;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public GeminiCalorieEstimator(
            @Value("${app.gemini.api-key:}") String apiKey,
            @Value("${app.gemini.model:gemini-3.5-flash-lite}") String model,
            ObjectMapper objectMapper
    ) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = model;
        this.restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
        this.objectMapper = objectMapper;
    }

    public boolean isConfigured() {
        return !apiKey.isBlank();
    }

    public EstimateCaloriesResponse estimate(EstimateCaloriesRequest request) {
        if (request.unit() == FoodUnit.KCAL) {
            int exact = request.quantity().setScale(0, RoundingMode.HALF_UP).intValue();
            return new EstimateCaloriesResponse(true, exact, "Direct kcal quantity provided", null);
        }

        if (!isConfigured()) {
            return new EstimateCaloriesResponse(
                    false,
                    null,
                    null,
                    "Set GEMINI_API_KEY in .env to enable AI calorie estimation, or enter calories manually."
            );
        }

        String prompt = String.format(
                "Estimate total kilocalories (kcal) for: %s %s of %s (category: %s). "
                        + "Return strictly JSON with integer field 'estimatedCalories' and brief string 'reasoning' (under 120 chars).",
                request.quantity().stripTrailingZeros().toPlainString(),
                request.unit().name().toLowerCase(),
                request.foodName().trim(),
                request.category().name().toLowerCase()
        );

        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json",
                        "temperature", 0.1
                )
        );

        try {
            String rawResponse = restClient.post()
                    .uri("/v1beta/models/{model}:generateContent?key={key}", model, apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(rawResponse);
            String jsonText = root.path("candidates").path(0)
                    .path("content").path("parts").path(0)
                    .path("text").asText("");

            if (jsonText.isBlank()) {
                return new EstimateCaloriesResponse(false, null, null, "Gemini returned an empty response.");
            }

            JsonNode parsed = objectMapper.readTree(jsonText);
            if (!parsed.has("estimatedCalories") || !parsed.get("estimatedCalories").isNumber()) {
                return new EstimateCaloriesResponse(false, null, null, "Could not parse calorie estimate.");
            }

            int kcal = Math.max(0, parsed.get("estimatedCalories").asInt());
            String reasoning = parsed.path("reasoning").asText("Estimated by Gemini Flash");
            return new EstimateCaloriesResponse(true, kcal, reasoning, null);
        } catch (Exception ex) {
            return new EstimateCaloriesResponse(
                    true,
                    null,
                    null,
                    "AI estimate failed (" + ex.getClass().getSimpleName() + "). You can still enter calories manually."
            );
        }
    }
}
