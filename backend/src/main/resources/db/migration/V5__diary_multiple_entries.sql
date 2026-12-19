-- Phase 5 enhancement: support multiple timestamped diary entries per day

CREATE TABLE diary_entries (
    id          BIGSERIAL    PRIMARY KEY,
    log_date    DATE         NOT NULL,
    entry_time  TIME         NOT NULL,
    entry_type  VARCHAR(16)  NOT NULL CHECK (entry_type IN ('WORKOUT', 'WORK', 'MOOD', 'NOTE')),
    mood_score  SMALLINT     CHECK (mood_score IS NULL OR (mood_score BETWEEN 1 AND 5)),
    content     TEXT,
    source      VARCHAR(16)  NOT NULL DEFAULT 'MANUAL' CHECK (source IN ('MANUAL', 'VOICE')),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_diary_entries_date_time ON diary_entries (log_date, entry_time);

-- Migrate any existing rows from daily_diary_entries before dropping it
INSERT INTO diary_entries (log_date, entry_time, entry_type, mood_score, content, source, created_at, updated_at)
SELECT log_date, TIME '09:00:00', 'WORKOUT', NULL, workout_summary, 'MANUAL', created_at, updated_at
FROM daily_diary_entries
WHERE workout_summary IS NOT NULL AND BTRIM(workout_summary) <> '';

INSERT INTO diary_entries (log_date, entry_time, entry_type, mood_score, content, source, created_at, updated_at)
SELECT log_date, TIME '17:00:00', 'WORK', NULL, work_summary, 'MANUAL', created_at, updated_at
FROM daily_diary_entries
WHERE work_summary IS NOT NULL AND BTRIM(work_summary) <> '';

INSERT INTO diary_entries (log_date, entry_time, entry_type, mood_score, content, source, created_at, updated_at)
SELECT log_date, TIME '20:00:00',
       CASE WHEN notes IS NULL OR BTRIM(notes) = '' THEN 'MOOD' ELSE 'NOTE' END,
       mood_score,
       NULLIF(BTRIM(notes), ''),
       'MANUAL', created_at, updated_at
FROM daily_diary_entries
WHERE mood_score IS NOT NULL OR (notes IS NOT NULL AND BTRIM(notes) <> '');

DROP TABLE daily_diary_entries;
