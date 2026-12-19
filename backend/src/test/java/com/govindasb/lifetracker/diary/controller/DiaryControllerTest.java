package com.govindasb.lifetracker.diary.controller;

import com.govindasb.lifetracker.diary.dto.DiaryDayBadgeDto;
import com.govindasb.lifetracker.diary.dto.DiaryDayDetailResponse;
import com.govindasb.lifetracker.diary.dto.DiaryEntryDto;
import com.govindasb.lifetracker.diary.dto.DiaryMonthResponse;
import com.govindasb.lifetracker.diary.dto.GoogleCalendarStatusDto;
import com.govindasb.lifetracker.diary.entity.DiaryEntrySource;
import com.govindasb.lifetracker.diary.entity.DiaryEntryType;
import com.govindasb.lifetracker.diary.service.DiaryService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(DiaryController.class)
class DiaryControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private DiaryService diaryService;

    @Test
    void monthCalendarReturnsEntryCountsAndMood() throws Exception {
        LocalDate day = LocalDate.of(2026, 12, 18);
        when(diaryService.getMonthOverview("2026-12")).thenReturn(new DiaryMonthResponse(
                "2026-12",
                new GoogleCalendarStatusDto(false, false, null, "Not configured"),
                List.of(new DiaryDayBadgeDto(day, 3, (short) 4, 3, 2, 1450, 1, new BigDecimal("25.00")))
        ));

        mvc.perform(get("/api/diary/month").param("month", "2026-12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days[0].diaryEntryCount").value(3))
                .andExpect(jsonPath("$.days[0].latestMoodScore").value(4));
    }

    @Test
    void dayDetailCreateAndDeleteEntriesWork() throws Exception {
        LocalDate day = LocalDate.of(2026, 12, 18);
        DiaryEntryDto entry = new DiaryEntryDto(
                42L, day, LocalTime.of(8, 15), DiaryEntryType.WORKOUT, (short) 5,
                "Push day PR", DiaryEntrySource.MANUAL, Instant.now()
        );
        when(diaryService.getDayDetail(day)).thenReturn(new DiaryDayDetailResponse(
                day, List.of(entry), List.of(), 0, 2000, List.of(), BigDecimal.ZERO, List.of(),
                new GoogleCalendarStatusDto(false, false, null, "Not configured"), List.of()
        ));
        when(diaryService.createEntry(any())).thenReturn(entry);

        mvc.perform(get("/api/diary/day/2026-12-18"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.entries[0].content").value("Push day PR"));

        mvc.perform(post("/api/diary/entries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "logDate": "2026-12-18",
                                  "entryTime": "08:15",
                                  "entryType": "WORKOUT",
                                  "moodScore": 5,
                                  "content": "Push day PR"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(42));

        mvc.perform(delete("/api/diary/entries/42"))
                .andExpect(status().isNoContent());

        verify(diaryService).deleteEntry(eq(42L));
    }
}
