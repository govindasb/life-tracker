package com.govindasb.lifetracker.voice.controller;

import com.govindasb.lifetracker.habits.entity.HabitPolarity;
import com.govindasb.lifetracker.voice.dto.VoiceCommitResponse;
import com.govindasb.lifetracker.voice.dto.VoiceDraftHabitDto;
import com.govindasb.lifetracker.voice.dto.VoiceParseResponse;
import com.govindasb.lifetracker.voice.dto.VoiceStatusResponse;
import com.govindasb.lifetracker.voice.dto.VoiceStatusResponse.HabitOptionDto;
import com.govindasb.lifetracker.voice.service.VoiceCommitService;
import com.govindasb.lifetracker.voice.service.VoiceParsingService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(VoiceController.class)
class VoiceControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private VoiceParsingService parsingService;

    @MockitoBean
    private VoiceCommitService commitService;

    @Test
    void statusParseAndCommitEndpointsWork() throws Exception {
        when(parsingService.getStatus()).thenReturn(new VoiceStatusResponse(
                true,
                "gemini-2.5-flash",
                List.of(new HabitOptionDto("workout", "Workout", HabitPolarity.POSITIVE)),
                List.of("Dining", "Groceries"),
                "Ready"
        ));

        when(parsingService.parseTranscript(any())).thenReturn(new VoiceParseResponse(
                true,
                "Detected workout habit.",
                null,
                List.of(new VoiceDraftHabitDto("workout", LocalDate.of(2026, 12, 19), true)),
                List.of(),
                List.of(),
                List.of()
        ));

        when(commitService.commitAll(any())).thenReturn(new VoiceCommitResponse(
                1, List.of(), 0, 0, 0, List.of()
        ));

        mvc.perform(get("/api/voice/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.aiConfigured").value(true))
                .andExpect(jsonPath("$.habits[0].habitKey").value("workout"));

        mvc.perform(post("/api/voice/parse")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"transcript": "I worked out today"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.habits[0].habitKey").value("workout"));

        mvc.perform(post("/api/voice/commit")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "habits": [{"habitKey": "workout", "logDate": "2026-12-19", "completed": true}],
                                  "foodLogs": [],
                                  "expenses": [],
                                  "diaryEntries": []
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.habitsSaved").value(1));
    }
}
