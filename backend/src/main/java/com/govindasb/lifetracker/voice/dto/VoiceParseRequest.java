package com.govindasb.lifetracker.voice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record VoiceParseRequest(
        @NotBlank(message = "Transcript is required")
        @Size(max = 3000, message = "Transcript must be at most 3000 characters")
        String transcript,

        LocalDate referenceDate
) {
}
