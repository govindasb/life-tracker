package com.govindasb.lifetracker.voice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.govindasb.lifetracker.diary.entity.DiaryEntryType;
import com.govindasb.lifetracker.expenses.entity.BudgetLimit;
import com.govindasb.lifetracker.expenses.repository.BudgetLimitRepository;
import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodUnit;
import com.govindasb.lifetracker.habits.entity.HabitDefinition;
import com.govindasb.lifetracker.habits.repository.HabitDefinitionRepository;
import com.govindasb.lifetracker.voice.dto.VoiceDraftDiaryDto;
import com.govindasb.lifetracker.voice.dto.VoiceDraftExpenseDto;
import com.govindasb.lifetracker.voice.dto.VoiceDraftFoodDto;
import com.govindasb.lifetracker.voice.dto.VoiceDraftHabitDto;
import com.govindasb.lifetracker.voice.dto.VoiceParseRequest;
import com.govindasb.lifetracker.voice.dto.VoiceParseResponse;
import com.govindasb.lifetracker.voice.dto.VoiceStatusResponse;
import com.govindasb.lifetracker.voice.dto.VoiceStatusResponse.HabitOptionDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class VoiceParsingService {

    private static final Logger log = LoggerFactory.getLogger(VoiceParsingService.class);

    private final HabitDefinitionRepository habitDefinitionRepository;
    private final BudgetLimitRepository budgetLimitRepository;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public VoiceParsingService(
            HabitDefinitionRepository habitDefinitionRepository,
            BudgetLimitRepository budgetLimitRepository,
            ObjectMapper objectMapper,
            @Value("${app.gemini.api-key:}") String apiKey,
            @Value("${app.gemini.model:gemini-3.5-flash-lite}") String model
    ) {
        this.habitDefinitionRepository = habitDefinitionRepository;
        this.budgetLimitRepository = budgetLimitRepository;
        this.objectMapper = objectMapper;
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = model == null || model.isBlank() ? "gemini-3.5-flash-lite" : model.trim();
        this.restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
    }

    public boolean isConfigured() {
        return !apiKey.isBlank();
    }

    @Transactional(readOnly = true)
    public VoiceStatusResponse getStatus() {
        List<HabitOptionDto> habits = habitDefinitionRepository
                .findByActiveTrueOrderBySortOrderAscIdAsc()
                .stream()
                .map(h -> new HabitOptionDto(h.getHabitKey(), h.getDisplayName(), h.getPolarity()))
                .toList();

        List<String> categories = budgetLimitRepository
                .findByActiveTrueOrderByCategoryAsc()
                .stream()
                .map(BudgetLimit::getCategory)
                .toList();

        String message = isConfigured()
                ? "Gemini Flash (" + model + ") is ready to parse voice & text logs."
                : "Set GEMINI_API_KEY in .env to enable AI transcript parsing (you can still add items manually in the confirmation card).";

        return new VoiceStatusResponse(isConfigured(), model, habits, categories, message);
    }

    @Transactional(readOnly = true)
    public VoiceParseResponse parseTranscript(VoiceParseRequest request) {
        LocalDate refDate = request.referenceDate() != null ? request.referenceDate() : LocalDate.now();
        LocalTime nowTime = LocalTime.now().withSecond(0).withNano(0);

        if (!isConfigured()) {
            return new VoiceParseResponse(
                    false,
                    null,
                    "GEMINI_API_KEY is not configured in .env. Add your key and restart, or compose entries manually below.",
                    List.of(),
                    List.of(),
                    List.of(),
                    List.of()
            );
        }

        List<HabitDefinition> activeHabits = habitDefinitionRepository.findByActiveTrueOrderBySortOrderAscIdAsc();
        Set<String> validHabitKeys = activeHabits.stream()
                .map(HabitDefinition::getHabitKey)
                .collect(Collectors.toSet());

        List<String> activeCategories = budgetLimitRepository.findByActiveTrueOrderByCategoryAsc()
                .stream()
                .map(BudgetLimit::getCategory)
                .toList();

        String prompt = buildPrompt(request.transcript(), refDate, nowTime, activeHabits, activeCategories);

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
                return new VoiceParseResponse(
                        true, null, "Gemini returned an empty response. Please try again.",
                        List.of(), List.of(), List.of(), List.of()
                );
            }

            JsonNode parsed = objectMapper.readTree(jsonText);
            return mapParsedJson(parsed, refDate, nowTime, validHabitKeys, activeCategories);
        } catch (Exception ex) {
            log.warn("Voice transcript parsing failed: {}", ex.getMessage());
            return new VoiceParseResponse(
                    true,
                    null,
                    "Parsing failed (" + ex.getClass().getSimpleName() + "). Check your GEMINI_API_KEY or network connection.",
                    List.of(),
                    List.of(),
                    List.of(),
                    List.of()
            );
        }
    }

    private String buildPrompt(
            String transcript,
            LocalDate refDate,
            LocalTime nowTime,
            List<HabitDefinition> habits,
            List<String> categories
    ) {
        String habitList = habits.stream()
                .map(h -> h.getHabitKey() + " (" + h.getDisplayName() + ", " + h.getPolarity() + ")")
                .collect(Collectors.joining(", "));

        String categoryList = categories.isEmpty()
                ? "Groceries, Dining, Transport, Shopping, Entertainment, Bills & Utilities, Health, Other"
                : String.join(", ", categories);

        return """
                You are a structured JSON extractor for a personal Life Tracker app.
                Today's local date is %s and current local time is %s.
                Resolve relative dates like "today" or "yesterday" into YYYY-MM-DD based on today's date.

                Active habit keys: [%s]
                Active expense categories: [%s]
                Valid food units: [PLATE, BOWL, CUP, PIECE, SERVING, GRAMS, ML, DRINK, KCAL]
                Valid food categories: [MEAL, SNACK, SWEET, BEVERAGE, ALCOHOL, OTHER]
                Valid diary entry types: [WORKOUT, WORK, MOOD, NOTE]

                Extract ONLY items explicitly mentioned or clearly implied by the user's transcript.
                Do not invent items. Return strictly valid JSON with this exact structure:
                {
                  "summary": "Brief 1-sentence confirmation summary",
                  "habits": [
                    { "habitKey": "one of the active habit keys", "logDate": "YYYY-MM-DD", "completed": true }
                  ],
                  "foodLogs": [
                    {
                      "consumedDate": "YYYY-MM-DD",
                      "consumedTime": "HH:mm",
                      "foodName": "item name",
                      "quantity": 1,
                      "unit": "BOWL",
                      "estimatedCalories": 450,
                      "category": "MEAL",
                      "ateOut": false,
                      "notes": null
                    }
                  ],
                  "expenses": [
                    {
                      "txDate": "YYYY-MM-DD",
                      "amount": 14.50,
                      "category": "Dining",
                      "merchant": "Chipotle",
                      "notes": null
                    }
                  ],
                  "diaryEntries": [
                    {
                      "logDate": "YYYY-MM-DD",
                      "entryTime": "HH:mm",
                      "entryType": "WORKOUT",
                      "moodScore": 4,
                      "content": "Concise note"
                    }
                  ]
                }

                User transcript:
                "%s"
                """.formatted(
                refDate,
                nowTime.format(DateTimeFormatter.ofPattern("HH:mm")),
                habitList,
                categoryList,
                transcript.replace("\"", "'")
        );
    }

    private VoiceParseResponse mapParsedJson(
            JsonNode parsed,
            LocalDate refDate,
            LocalTime nowTime,
            Set<String> validHabitKeys,
            List<String> activeCategories
    ) {
        String summary = parsed.path("summary").asText("Review and confirm extracted items below.");

        List<VoiceDraftHabitDto> habits = new ArrayList<>();
        Set<String> dedupeHabits = new HashSet<>();
        if (parsed.path("habits").isArray()) {
            for (JsonNode node : parsed.get("habits")) {
                String key = node.path("habitKey").asText("").trim().toLowerCase(Locale.ROOT);
                if (!validHabitKeys.contains(key)) continue;
                LocalDate date = parseDateOrDefault(node.path("logDate").asText(null), refDate);
                boolean completed = node.path("completed").asBoolean(true);
                if (dedupeHabits.add(key + "|" + date)) {
                    habits.add(new VoiceDraftHabitDto(key, date, completed));
                }
            }
        }

        List<VoiceDraftFoodDto> foodLogs = new ArrayList<>();
        if (parsed.path("foodLogs").isArray()) {
            for (JsonNode node : parsed.get("foodLogs")) {
                String name = node.path("foodName").asText("").trim();
                if (name.isBlank()) continue;
                LocalDate date = parseDateOrDefault(node.path("consumedDate").asText(null), refDate);
                LocalTime time = parseTimeOrDefault(node.path("consumedTime").asText(null), nowTime);
                BigDecimal qty = parsePositiveDecimal(node.path("quantity"), BigDecimal.ONE);
                FoodUnit unit = parseEnumOrDefault(FoodUnit.class, node.path("unit").asText(null), FoodUnit.SERVING);
                Integer kcal = node.hasNonNull("estimatedCalories") && node.get("estimatedCalories").isNumber()
                        ? Math.max(0, node.get("estimatedCalories").asInt())
                        : null;
                FoodCategory cat = parseEnumOrDefault(FoodCategory.class, node.path("category").asText(null), FoodCategory.MEAL);
                boolean ateOut = node.path("ateOut").asBoolean(false);
                String notes = node.hasNonNull("notes") ? blankToNull(node.get("notes").asText()) : null;
                foodLogs.add(new VoiceDraftFoodDto(date, time, name, qty, unit, kcal, cat, ateOut, notes));
            }
        }

        List<VoiceDraftExpenseDto> expenses = new ArrayList<>();
        if (parsed.path("expenses").isArray()) {
            for (JsonNode node : parsed.get("expenses")) {
                BigDecimal amount = parsePositiveDecimal(node.path("amount"), null);
                String merchant = node.path("merchant").asText("").trim();
                if (amount == null || merchant.isBlank()) continue;
                LocalDate date = parseDateOrDefault(node.path("txDate").asText(null), refDate);
                String rawCategory = node.path("category").asText("Other").trim();
                String category = matchCategory(rawCategory, activeCategories);
                String notes = node.hasNonNull("notes") ? blankToNull(node.get("notes").asText()) : null;
                expenses.add(new VoiceDraftExpenseDto(date, amount, category, merchant, notes));
            }
        }

        List<VoiceDraftDiaryDto> diaryEntries = new ArrayList<>();
        if (parsed.path("diaryEntries").isArray()) {
            for (JsonNode node : parsed.get("diaryEntries")) {
                String content = node.hasNonNull("content") ? blankToNull(node.get("content").asText()) : null;
                Short mood = null;
                if (node.hasNonNull("moodScore") && node.get("moodScore").isNumber()) {
                    int m = node.get("moodScore").asInt();
                    if (m >= 1 && m <= 5) {
                        mood = (short) m;
                    }
                }
                if (content == null && mood == null) continue;
                LocalDate date = parseDateOrDefault(node.path("logDate").asText(null), refDate);
                LocalTime time = parseTimeOrDefault(node.path("entryTime").asText(null), nowTime);
                DiaryEntryType type = parseEnumOrDefault(DiaryEntryType.class, node.path("entryType").asText(null), DiaryEntryType.NOTE);
                diaryEntries.add(new VoiceDraftDiaryDto(date, time, type, mood, content));
            }
        }

        return new VoiceParseResponse(true, summary, null, habits, foodLogs, expenses, diaryEntries);
    }

    private String matchCategory(String raw, List<String> activeCategories) {
        if (raw.isBlank()) return "Other";
        for (String existing : activeCategories) {
            if (existing.equalsIgnoreCase(raw)) {
                return existing;
            }
        }
        return raw;
    }

    private LocalDate parseDateOrDefault(String value, LocalDate fallback) {
        if (value == null || value.isBlank()) return fallback;
        try {
            return LocalDate.parse(value.trim());
        } catch (Exception ignored) {
            return fallback;
        }
    }

    private LocalTime parseTimeOrDefault(String value, LocalTime fallback) {
        if (value == null || value.isBlank()) return fallback;
        try {
            return LocalTime.parse(value.trim());
        } catch (Exception ignored) {
            return fallback;
        }
    }

    private BigDecimal parsePositiveDecimal(JsonNode node, BigDecimal fallback) {
        if (node == null || !node.isNumber()) return fallback;
        BigDecimal val = node.decimalValue();
        return val.compareTo(BigDecimal.ZERO) > 0 ? val : fallback;
    }

    private <E extends Enum<E>> E parseEnumOrDefault(Class<E> enumType, String raw, E fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        try {
            return Enum.valueOf(enumType, raw.trim().toUpperCase(Locale.ROOT));
        } catch (Exception ignored) {
            return fallback;
        }
    }

    private String blankToNull(String text) {
        if (text == null) return null;
        String trimmed = text.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
