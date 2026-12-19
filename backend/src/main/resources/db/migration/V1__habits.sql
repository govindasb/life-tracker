CREATE TABLE habit_definitions (
    id BIGSERIAL PRIMARY KEY,
    habit_key VARCHAR(64) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    polarity VARCHAR(16) NOT NULL CHECK (polarity IN ('POSITIVE', 'NEGATIVE')),
    sort_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE habit_logs (
    id BIGSERIAL PRIMARY KEY,
    habit_id BIGINT NOT NULL REFERENCES habit_definitions(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    completed BOOLEAN NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_habit_logs_habit_date UNIQUE (habit_id, log_date)
);

CREATE INDEX idx_habit_logs_log_date ON habit_logs (log_date);
CREATE INDEX idx_habit_logs_habit_date ON habit_logs (habit_id, log_date);

INSERT INTO habit_definitions (habit_key, display_name, polarity, sort_order) VALUES
    ('workout',       'Workout',       'POSITIVE', 1),
    ('hydrated',      'Hydrated',      'POSITIVE', 2),
    ('vitamins',      'Vitamins',      'POSITIVE', 3),
    ('walk',          'Walk',          'POSITIVE', 4),
    ('leetcode',      'LeetCode',      'POSITIVE', 5),
    ('github_commit', 'GitHub Commit', 'POSITIVE', 6),
    ('smoke',         'Smoke',         'NEGATIVE', 7),
    ('drink',         'Drink',         'NEGATIVE', 8),
    ('ate_out',       'Ate Out',       'NEGATIVE', 9),
    ('ate_sweet',     'Ate Sweet',     'NEGATIVE', 10);
