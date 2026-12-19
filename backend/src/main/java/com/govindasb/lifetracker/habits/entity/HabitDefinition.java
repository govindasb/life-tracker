package com.govindasb.lifetracker.habits.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "habit_definitions")
public class HabitDefinition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "habit_key", nullable = false, unique = true, length = 64)
    private String habitKey;

    @Column(name = "display_name", nullable = false, length = 100)
    private String displayName;

    @Enumerated(EnumType.STRING)
    @Column(name = "polarity", nullable = false, length = 16)
    private HabitPolarity polarity;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected HabitDefinition() {
    }

    public HabitDefinition(String habitKey, String displayName, HabitPolarity polarity, int sortOrder) {
        this.habitKey = habitKey;
        this.displayName = displayName;
        this.polarity = polarity;
        this.sortOrder = sortOrder;
        this.active = true;
    }

    @PrePersist
    void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
        }
    }

    public Long getId() {
        return id;
    }

    public String getHabitKey() {
        return habitKey;
    }

    public String getDisplayName() {
        return displayName;
    }

    public HabitPolarity getPolarity() {
        return polarity;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public boolean isActive() {
        return active;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
