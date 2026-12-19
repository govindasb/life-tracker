package com.govindasb.lifetracker.diary.repository;

import com.govindasb.lifetracker.diary.entity.DiaryEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface DiaryEntryRepository extends JpaRepository<DiaryEntry, Long> {

    List<DiaryEntry> findByLogDateOrderByEntryTimeAscIdAsc(LocalDate logDate);

    List<DiaryEntry> findByLogDateBetweenOrderByLogDateAscEntryTimeAscIdAsc(LocalDate start, LocalDate end);
}
