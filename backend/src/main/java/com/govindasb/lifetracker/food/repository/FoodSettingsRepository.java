package com.govindasb.lifetracker.food.repository;

import com.govindasb.lifetracker.food.entity.FoodSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FoodSettingsRepository extends JpaRepository<FoodSettings, Short> {
}
