CREATE TABLE food_logs (
    id BIGSERIAL PRIMARY KEY,
    consumed_date DATE NOT NULL,
    consumed_time TIME NOT NULL,
    food_name VARCHAR(160) NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
    unit VARCHAR(24) NOT NULL CHECK (unit IN ('PLATE', 'BOWL', 'CUP', 'PIECE', 'SERVING', 'GRAMS', 'ML', 'DRINK', 'KCAL')),
    estimated_calories INT NULL CHECK (estimated_calories >= 0),
    calorie_source VARCHAR(16) NOT NULL DEFAULT 'NONE' CHECK (calorie_source IN ('MANUAL', 'AI_ESTIMATE', 'NONE')),
    category VARCHAR(24) NOT NULL CHECK (category IN ('MEAL', 'SNACK', 'SWEET', 'BEVERAGE', 'ALCOHOL', 'OTHER')),
    ate_out BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT NULL,
    source VARCHAR(24) NOT NULL DEFAULT 'MANUAL' CHECK (source IN ('MANUAL', 'VOICE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_food_logs_date_time ON food_logs (consumed_date, consumed_time);
CREATE INDEX idx_food_logs_category_date ON food_logs (category, consumed_date);

CREATE TABLE food_settings (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    daily_calorie_target INT NOT NULL CHECK (daily_calorie_target > 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO food_settings (id, daily_calorie_target) VALUES (1, 2000);
