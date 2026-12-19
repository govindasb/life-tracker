package com.govindasb.lifetracker.habits.validator;

import com.govindasb.lifetracker.habits.dto.CreateHabitRequest;
import com.govindasb.lifetracker.habits.dto.LogTodayHabitRequest;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class HabitValidator {

    public String resolveHabitKey(CreateHabitRequest request) {
        String raw = (request.habitKey() != null && !request.habitKey().isBlank())
                ? request.habitKey()
                : request.displayName();

        String slug = raw.trim()
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "_")
                .replaceAll("^_+|_+$", "");

        if (slug.isBlank()) {
            throw new IllegalArgumentException("Habit key must contain at least one letter or number");
        }
        if (slug.length() > 64) {
            slug = slug.substring(0, 64);
        }
        return slug;
    }

    public void validateTodayLog(LogTodayHabitRequest request) {
        if (!Boolean.TRUE.equals(request.attested())) {
            throw new IllegalArgumentException("You must confirm attestation before locking today's habit entry");
        }
    }

    public int resolveYear(Integer requestedYear, int currentYear) {
        int year = (requestedYear == null) ? currentYear : requestedYear;
        if (year < 2000 || year > currentYear) {
            throw new IllegalArgumentException("Year must be between 2000 and " + currentYear);
        }
        return year;
    }
}
