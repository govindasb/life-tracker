-- Phase 4: Tab 3 — Manual Expenses, Monthly Category Budgets & Alerts

CREATE TABLE budget_limits (
    id                    BIGSERIAL PRIMARY KEY,
    category              VARCHAR(64)    NOT NULL UNIQUE,
    monthly_limit         NUMERIC(12,2)  NOT NULL CHECK (monthly_limit > 0),
    warning_threshold_pct INT            NOT NULL DEFAULT 80 CHECK (warning_threshold_pct BETWEEN 1 AND 100),
    active                BOOLEAN        NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TABLE transactions (
    id          BIGSERIAL PRIMARY KEY,
    tx_date     DATE           NOT NULL,
    amount      NUMERIC(12,2)  NOT NULL CHECK (amount > 0),
    category    VARCHAR(64)    NOT NULL,
    merchant    VARCHAR(120)   NOT NULL,
    notes       TEXT,
    source      VARCHAR(24)    NOT NULL DEFAULT 'MANUAL' CHECK (source IN ('MANUAL', 'VOICE')),
    created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transactions_tx_date ON transactions (tx_date);
CREATE INDEX idx_transactions_category_date ON transactions (category, tx_date);

CREATE TABLE budget_alerts (
    id             BIGSERIAL PRIMARY KEY,
    category       VARCHAR(64)    NOT NULL,
    billing_month  VARCHAR(7)     NOT NULL,
    threshold_type VARCHAR(16)    NOT NULL CHECK (threshold_type IN ('WARNING', 'EXCEEDED')),
    spent_amount   NUMERIC(12,2)  NOT NULL,
    limit_amount   NUMERIC(12,2)  NOT NULL,
    acknowledged   BOOLEAN        NOT NULL DEFAULT FALSE,
    created_at     TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_budget_alerts_cat_month_type UNIQUE (category, billing_month, threshold_type)
);

CREATE INDEX idx_budget_alerts_month ON budget_alerts (billing_month);

INSERT INTO budget_limits (category, monthly_limit, warning_threshold_pct, active) VALUES
    ('Groceries',          400.00, 80, TRUE),
    ('Dining',             250.00, 80, TRUE),
    ('Transport',          150.00, 80, TRUE),
    ('Shopping',           200.00, 80, TRUE),
    ('Entertainment',      100.00, 80, TRUE),
    ('Bills & Utilities',  300.00, 80, TRUE),
    ('Health',             100.00, 80, TRUE),
    ('Other',              150.00, 80, TRUE);
