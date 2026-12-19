package com.govindasb.lifetracker.diary.entity;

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

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "diary_entries")
public class DiaryEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;

    @Column(name = "entry_time", nullable = false)
    private LocalTime entryTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "entry_type", nullable = false, length = 16)
    private DiaryEntryType entryType;

    @Column(name = "mood_score")
    private Short moodScore;

    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(name = "source", nullable = false, length = 16)
    private DiaryEntrySource source = DiaryEntrySource.MANUAL;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected DiaryEntry() {
    }

    public DiaryEntry(
            LocalDate logDate,
            LocalTime entryTime,
            DiaryEntryType entryType,
            Short moodScore,
            String content,
            DiaryEntrySource source
    ) {
        this.logDate = logDate;
        this.entryTime = entryTime;
        this.entryType = entryType;
        this.moodScore = moodScore;
        this.content = content;
        this.source = source != null ? source : DiaryEntrySource.MANUAL;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public LocalDate getLogDate() {
        return logDate;
    }

    public void setLogDate(LocalDate logDate) {
        this.logDate = logDate;
    }

    public LocalTime getEntryTime() {
        return entryTime;
    }

    public void setEntryTime(LocalTime entryTime) {
        this.entryTime = entryTime;
    }

    public DiaryEntryType getEntryType() {
        return entryType;
    }

    public void setEntryType(DiaryEntryType entryType) {
        this.entryType = entryType;
    }

    public Short getMoodScore() {
        return moodScore;
    }

    public void setMoodScore(Short moodScore) {
        this.moodScore = moodScore;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public DiaryEntrySource getSource() {
        return source;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
