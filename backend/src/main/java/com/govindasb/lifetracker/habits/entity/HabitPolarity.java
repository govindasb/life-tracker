package com.govindasb.lifetracker.habits.entity;

public enum HabitPolarity {
    POSITIVE,
    NEGATIVE;

    public boolean isWin(boolean completed) {
        return this == POSITIVE ? completed : !completed;
    }
}
