package com.govindasb.lifetracker.habits.repository;

import com.govindasb.lifetracker.habits.entity.HabitDefinition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface HabitDefinitionRepository extends JpaRepository<HabitDefinition, Long> {

    List<HabitDefinition> findByActiveTrueOrderBySortOrderAscIdAsc();

    Optional<HabitDefinition> findByHabitKey(String habitKey);

    boolean existsByHabitKey(String habitKey);

    @Query("SELECT COALESCE(MAX(h.sortOrder), 0) FROM HabitDefinition h")
    int findMaxSortOrder();
}
