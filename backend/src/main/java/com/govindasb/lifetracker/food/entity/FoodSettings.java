package com.govindasb.lifetracker.food.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "food_settings")
public class FoodSettings {

    public static final short SINGLETON_ID = 1;

    @Id
    @Column(name = "id")
    private Short id = SINGLETON_ID;

    @Column(name = "daily_calorie_target", nullable = false)
    private int dailyCalorieTarget = 2000;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected FoodSettings() {
    }

    public FoodSettings(int dailyCalorieTarget) {
        this.id = SINGLETON_ID;
        this.dailyCalorieTarget = dailyCalorieTarget;
    }

    @PrePersist
    @PreUpdate
    void touch() {
        this.updatedAt = Instant.now();
    }

    public Short getId() {
        return id;
    }

    public int getDailyCalorieTarget() {
        return dailyCalorieTarget;
    }

    public void setDailyCalorieTarget(int dailyCalorieTarget) {
        this.dailyCalorieTarget = dailyCalorieTarget;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
