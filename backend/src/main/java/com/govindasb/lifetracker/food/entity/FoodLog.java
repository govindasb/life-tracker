package com.govindasb.lifetracker.food.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "food_logs")
public class FoodLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "consumed_date", nullable = false)
    private LocalDate consumedDate;

    @Column(name = "consumed_time", nullable = false)
    private LocalTime consumedTime;

    @Column(name = "food_name", nullable = false, length = 160)
    private String foodName;

    @Column(name = "quantity", nullable = false, precision = 10, scale = 2)
    private BigDecimal quantity;

    @Enumerated(EnumType.STRING)
    @Column(name = "unit", nullable = false, length = 24)
    private FoodUnit unit;

    @Column(name = "estimated_calories")
    private Integer estimatedCalories;

    @Enumerated(EnumType.STRING)
    @Column(name = "calorie_source", nullable = false, length = 16)
    private CalorieSource calorieSource = CalorieSource.NONE;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false, length = 24)
    private FoodCategory category;

    @Column(name = "ate_out", nullable = false)
    private boolean ateOut;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(name = "source", nullable = false, length = 24)
    private FoodLogSource source = FoodLogSource.MANUAL;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected FoodLog() {
    }

    public FoodLog(
            LocalDate consumedDate,
            LocalTime consumedTime,
            String foodName,
            BigDecimal quantity,
            FoodUnit unit,
            Integer estimatedCalories,
            CalorieSource calorieSource,
            FoodCategory category,
            boolean ateOut,
            String notes,
            FoodLogSource source
    ) {
        this.consumedDate = consumedDate;
        this.consumedTime = consumedTime;
        this.foodName = foodName;
        this.quantity = quantity;
        this.unit = unit;
        this.estimatedCalories = estimatedCalories;
        this.calorieSource = calorieSource;
        this.category = category;
        this.ateOut = ateOut;
        this.notes = notes;
        this.source = source;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (this.createdAt == null) {
            this.createdAt = now;
        }
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public LocalDate getConsumedDate() { return consumedDate; }
    public void setConsumedDate(LocalDate consumedDate) { this.consumedDate = consumedDate; }
    public LocalTime getConsumedTime() { return consumedTime; }
    public void setConsumedTime(LocalTime consumedTime) { this.consumedTime = consumedTime; }
    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }
    public BigDecimal getQuantity() { return quantity; }
    public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }
    public FoodUnit getUnit() { return unit; }
    public void setUnit(FoodUnit unit) { this.unit = unit; }
    public Integer getEstimatedCalories() { return estimatedCalories; }
    public void setEstimatedCalories(Integer estimatedCalories) { this.estimatedCalories = estimatedCalories; }
    public CalorieSource getCalorieSource() { return calorieSource; }
    public void setCalorieSource(CalorieSource calorieSource) { this.calorieSource = calorieSource; }
    public FoodCategory getCategory() { return category; }
    public void setCategory(FoodCategory category) { this.category = category; }
    public boolean isAteOut() { return ateOut; }
    public void setAteOut(boolean ateOut) { this.ateOut = ateOut; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public FoodLogSource getSource() { return source; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
