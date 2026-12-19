package com.govindasb.lifetracker.habits.repository;

import com.govindasb.lifetracker.habits.entity.HabitLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HabitLogRepository extends JpaRepository<HabitLog, Long> {

    List<HabitLog> findByLogDate(LocalDate logDate);

    List<HabitLog> findByHabitIdAndLogDateBetweenOrderByLogDateAsc(Long habitId, LocalDate start, LocalDate end);

    Optional<HabitLog> findByHabitIdAndLogDate(Long habitId, LocalDate logDate);

    boolean existsByHabitIdAndLogDate(Long habitId, LocalDate logDate);

    @Query("SELECT MIN(l.logDate) FROM HabitLog l WHERE l.habit.id = :habitId")
    Optional<LocalDate> findEarliestLogDateByHabitId(@Param("habitId") Long habitId);

    @Query("SELECT l FROM HabitLog l JOIN FETCH l.habit WHERE l.logDate = :logDate ORDER BY l.habit.sortOrder ASC, l.habit.id ASC")
    List<HabitLog> findWithHabitByLogDate(@Param("logDate") LocalDate logDate);

    @Query("SELECT l FROM HabitLog l JOIN FETCH l.habit WHERE l.logDate BETWEEN :start AND :end")
    List<HabitLog> findWithHabitByLogDateBetween(@Param("start") LocalDate start, @Param("end") LocalDate end);
}
