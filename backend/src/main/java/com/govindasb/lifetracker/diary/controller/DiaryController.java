package com.govindasb.lifetracker.diary.controller;

import com.govindasb.lifetracker.diary.dto.DiaryDayDetailResponse;
import com.govindasb.lifetracker.diary.dto.DiaryEntryDto;
import com.govindasb.lifetracker.diary.dto.DiaryMonthResponse;
import com.govindasb.lifetracker.diary.dto.SaveDiaryEntryRequest;
import com.govindasb.lifetracker.diary.service.DiaryService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/diary")
public class DiaryController {

    private final DiaryService diaryService;

    public DiaryController(DiaryService diaryService) {
        this.diaryService = diaryService;
    }

    @GetMapping("/month")
    public DiaryMonthResponse monthCalendar(
            @RequestParam(name = "month", required = false) String month
    ) {
        return diaryService.getMonthOverview(month);
    }

    @GetMapping("/day/{date}")
    public DiaryDayDetailResponse dayDetail(
            @PathVariable("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return diaryService.getDayDetail(date);
    }

    @PostMapping("/entries")
    public ResponseEntity<DiaryEntryDto> addEntry(@Valid @RequestBody SaveDiaryEntryRequest body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(diaryService.createEntry(body));
    }

    @PutMapping("/entries/{id}")
    public DiaryEntryDto editEntry(
            @PathVariable("id") Long id,
            @Valid @RequestBody SaveDiaryEntryRequest body
    ) {
        return diaryService.updateEntry(id, body);
    }

    @DeleteMapping("/entries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeEntry(@PathVariable("id") Long id) {
        diaryService.deleteEntry(id);
    }
}
