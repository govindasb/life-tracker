-- Phase 5: Tab 4 — Unified Diary & Read-Only Google Calendar Sync

CREATE TABLE daily_diary_entries (
    log_date         DATE         PRIMARY KEY,
    workout_summary  TEXT,
    work_summary     TEXT,
    mood_score       SMALLINT     CHECK (mood_score IS NULL OR (mood_score BETWEEN 1 AND 5)),
    notes            TEXT,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE google_oauth_tokens (
    provider       VARCHAR(32)  PRIMARY KEY,
    access_token   TEXT         NOT NULL,
    refresh_token  TEXT,
    expires_at     TIMESTAMPTZ  NOT NULL,
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
