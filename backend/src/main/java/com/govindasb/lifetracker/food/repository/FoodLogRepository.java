package com.govindasb.lifetracker.food.repository;

import com.govindasb.lifetracker.food.entity.FoodCategory;
import com.govindasb.lifetracker.food.entity.FoodLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface FoodLogRepository extends JpaRepository<FoodLog, Long> {

    List<FoodLog> findByConsumedDateOrderByConsumedTimeAscIdAsc(LocalDate consumedDate);

    List<FoodLog> findByConsumedDateBetweenOrderByConsumedDateAscConsumedTimeAsc(LocalDate start, LocalDate end);

    List<FoodLog> findByCategoryAndConsumedDateBetween(FoodCategory category, LocalDate start, LocalDate end);
}
