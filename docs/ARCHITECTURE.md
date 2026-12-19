# Life Tracker — System Architecture

## 1. Local Infrastructure & Container Topology

Life Tracker integrates directly into the shared local development environment managed by [`dev-infrastructure`](../../dev-infrastructure/README.md).

```text
Host Machine (Browser / DBeaver)
├── http://localhost:5173  ──► Frontend (React + Vite inside Dev Container)
├── http://localhost:8080  ──► Backend  (Spring Boot 3.4 inside Dev Container)
└── localhost:5432         ──► Shared PostgreSQL 17 (dev-postgres)

Docker Environment
├── dev-network (external bridge network)
│   ├── dev-postgres       (postgres:17, database: life_tracker_db)
│   └── life-tracker-dev   (VS Code Dev Container: Java 21 + Maven + Node 22)
└── External Persistent Volumes
    ├── postgres-data      (owned by dev-infrastructure)
    └── maven-cache        (mounted at /root/.m2/repository)
```

### Key Infrastructure Rules
- **Database connection inside Dev Container**: `jdbc:postgresql://dev-postgres:5432/life_tracker_db`
- **Database connection from host tools (e.g., DBeaver)**: `jdbc:postgresql://localhost:5432/life_tracker_db`
- **No duplicate Postgres service**: PostgreSQL lifecycle is owned solely by `dev-infrastructure` (`./start.sh` / `./stop.sh`).
- **Schema ownership**: Flyway migrations in `backend/src/main/resources/db/migration/` own the `life_tracker_db` schema (`spring.jpa.hibernate.ddl-auto=validate`).

---

## 2. Application Architecture

Single-user local full-stack monorepo:
- **Backend (`/backend`)**: Java 21, Spring Boot 3.4, Maven, Spring Web, Spring Data JPA, Spring Validation, Flyway, PostgreSQL driver, `web-push` (VAPID), Google Calendar REST client (OAuth2), Gemini REST client (`RestClient`).
- **Frontend (`/frontend`)**: React 19, TypeScript, Vite, Tailwind CSS, Service Worker for Web Push notifications, Web Speech API for voice capture.
- **CORS**: Backend allows `http://localhost:5173` during development.

---

## 3. Database Schema Design (`V1__init.sql`)

### 3.1 Tab 1 — Habits & Yearly Heatmap

#### `habit_definitions`
Configurable habits, seeded on initial migration with the 10 core habits.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK | |
| `habit_key` | `VARCHAR(64)` | UNIQUE, NOT NULL | Stable slug, e.g., `workout`, `smoke` |
| `display_name` | `VARCHAR(100)` | NOT NULL | UI label, e.g., `Workout`, `Ate Sweet` |
| `polarity` | `VARCHAR(16)` | NOT NULL, CHECK (`POSITIVE`, `NEGATIVE`) | Controls heatmap color mapping |
| `sort_order` | `INT` | NOT NULL DEFAULT 0 | Display order in Tab 1 |
| `active` | `BOOLEAN` | NOT NULL DEFAULT TRUE | Soft-archive without losing history |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

**Seeded Habits (10):**
- **POSITIVE** (`Yes = green`, `No = soft red`, `Unlogged = neutral`): `workout`, `hydrated`, `vitamins`, `walk`, `leetcode`, `github_commit`
- **NEGATIVE** (`No = green`, `Yes = red`, `Unlogged = neutral`): `smoke`, `drink`, `ate_out`, `ate_sweet`

#### `habit_logs`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK | |
| `habit_id` | `BIGINT` | FK -> `habit_definitions(id)`, NOT NULL | |
| `log_date` | `DATE` | NOT NULL | Calendar day (`YYYY-MM-DD`) |
| `completed` | `BOOLEAN` | NOT NULL | `true` = Yes, `false` = No; absence of row = Unlogged |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

- **Unique Constraint**: `(habit_id, log_date)`
- **Index**: `(log_date)` for fast yearly range scans (`YYYY-01-01` to `YYYY-12-31`) and daily diary lookups.

---

### 3.2 Tab 2 — Food & Drink Log (Nutrition & Alcohol Insights)

#### `food_logs` (`V2__food_logs.sql`)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK | |
| `consumed_date` | `DATE` | NOT NULL | Local calendar date consumed |
| `consumed_time` | `TIME` | NOT NULL | Local time consumed (eating window & frequency) |
| `food_name` | `VARCHAR(160)` | NOT NULL | Item or meal description |
| `quantity` | `NUMERIC(10,2)` | NOT NULL, CHECK (`> 0`) | Amount consumed |
| `unit` | `VARCHAR(24)` | NOT NULL | `PLATE`, `BOWL`, `CUP`, `PIECE`, `SERVING`, `GRAMS`, `ML`, `DRINK`, `KCAL` |
| `estimated_calories` | `INT` | NULL, CHECK (`>= 0`) | Manual value or optional Gemini estimate |
| `calorie_source` | `VARCHAR(16)` | NOT NULL DEFAULT `'MANUAL'` | `MANUAL`, `AI_ESTIMATE`, `NONE` |
| `category` | `VARCHAR(24)` | NOT NULL | `MEAL`, `SNACK`, `SWEET`, `BEVERAGE`, `ALCOHOL`, `OTHER` |
| `ate_out` | `BOOLEAN` | NOT NULL DEFAULT FALSE | Explicit flag |
| `notes` | `TEXT` | NULL | Optional details |
| `source` | `VARCHAR(24)` | NOT NULL DEFAULT `'MANUAL'` | `MANUAL`, `VOICE` |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

#### `food_settings` (`V2__food_logs.sql`)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `SMALLINT` | PK, CHECK (`id = 1`) | Singleton settings row |
| `daily_calorie_target` | `INT` | NOT NULL, CHECK (`> 0`) | Seeded to `2000` kcal |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

- **Explicit Habit Linkage**: When creating an entry for `today`, explicit tags (`SWEET` -> `ate_sweet`, `ALCOHOL` -> `drink`, `ate_out = true` -> `ate_out`) auto-log `completed = true` in `habit_logs` **only if that habit is unlogged today**.
- **Endpoints**: `GET /api/food/day?date=YYYY-MM-DD`, `POST /api/food/logs`, `PUT /api/food/logs/{id}`, `DELETE /api/food/logs/{id}`, `PUT /api/food/settings`, `POST /api/food/estimate-calories`.

---

### 3.3 Tab 3 — Manual Expenses, Budgets & Alerts

#### `budget_limits`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK | |
| `category` | `VARCHAR(64)` | UNIQUE, NOT NULL | e.g., `Dining`, `Groceries`, `Transport` |
| `monthly_limit` | `NUMERIC(12,2)` | NOT NULL, CHECK (`> 0`) | Monthly spend cap |
| `warning_threshold_pct` | `INT` | NOT NULL DEFAULT 80, CHECK (`1..100`) | Amber warning percentage |
| `active` | `BOOLEAN` | NOT NULL DEFAULT TRUE | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

#### `transactions`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK | |
| `tx_date` | `DATE` | NOT NULL | Transaction date |
| `amount` | `NUMERIC(12,2)` | NOT NULL, CHECK (`> 0`) | Spend amount |
| `category` | `VARCHAR(64)` | NOT NULL | Matches `budget_limits.category` or custom |
| `merchant` | `VARCHAR(120)` | NOT NULL | Vendor/description |
| `notes` | `TEXT` | NULL | Optional context |
| `source` | `VARCHAR(24)` | NOT NULL DEFAULT `'MANUAL'` | `MANUAL`, `VOICE` (extensible for future external sync) |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

- **Index**: `(tx_date)`, `(category, tx_date)` for monthly budget aggregation.

#### `budget_alerts`
Persists threshold crossings for in-app alert banners and prevents duplicate push notifications for the same threshold in the same month.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK | |
| `category` | `VARCHAR(64)` | NOT NULL | |
| `billing_month` | `CHAR(7)` | NOT NULL | Format `YYYY-MM` |
| `threshold_type` | `VARCHAR(16)` | NOT NULL, CHECK (`WARNING`, `EXCEEDED`) | `WARNING` (amber), `EXCEEDED` (red) |
| `spent_amount` | `NUMERIC(12,2)` | NOT NULL | Spend when alert fired |
| `limit_amount` | `NUMERIC(12,2)` | NOT NULL | Limit when alert fired |
| `acknowledged` | `BOOLEAN` | NOT NULL DEFAULT FALSE | Dismissed in UI |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

- **Unique Constraint**: `(category, billing_month, threshold_type)`
- **Desktop Alerts (MVP)**: Uses opt-in browser `Notification` API triggered immediately when a transaction or budget update crosses a new `WARNING` or `EXCEEDED` threshold (zero VAPID configuration required locally).
- **Endpoints**: `GET /api/expenses/month?month=YYYY-MM`, `POST /api/expenses/transactions`, `PUT /api/expenses/transactions/{id}`, `DELETE /api/expenses/transactions/{id}`, `POST /api/expenses/budgets`, `PUT /api/expenses/budgets/{id}`, `DELETE /api/expenses/budgets/{id}`, `PATCH /api/expenses/alerts/{id}/acknowledge`.

---

### 3.4 Tab 4 — Unified Diary & Google Calendar Sync

#### `diary_entries` (`V5__diary_multiple_entries.sql`)
Supports multiple timestamped journal entries per day.

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `BIGSERIAL` | PK | |
| `log_date` | `DATE` | NOT NULL | Local calendar date |
| `entry_time` | `TIME` | NOT NULL | Local time logged |
| `entry_type` | `VARCHAR(16)` | NOT NULL, CHECK (`WORKOUT`, `WORK`, `MOOD`, `NOTE`) | Entry category |
| `mood_score` | `SMALLINT` | NULL, CHECK (`1..5`) | Optional 1 (rough) to 5 (great) |
| `content` | `TEXT` | NULL | Free-text note/summary |
| `source` | `VARCHAR(16)` | NOT NULL DEFAULT `'MANUAL'` | `MANUAL`, `VOICE` |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

#### `google_oauth_tokens`
Single-row local token store for read-only Google Calendar sync (`scope: https://www.googleapis.com/auth/calendar.readonly`).

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `provider` | `VARCHAR(32)` | PK | `'google_calendar'` |
| `access_token` | `TEXT` | NOT NULL | OAuth2 access token |
| `refresh_token` | `TEXT` | NULL | Used to silently refresh access token |
| `expires_at` | `TIMESTAMPTZ` | NOT NULL | Token expiry |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

---

## 4. REST API Contract

### Tab 1 — Habits
- `GET /api/habits` — List all active habit definitions (ordered by `sort_order`), including `loggedToday` and `todayCompleted` status for the selector dropdown.
- `POST /api/habits` — Create a custom habit (`displayName`, `polarity`, optional `habitKey`).
- `GET /api/habits/{habitKey}/heatmap?year=YYYY` — Returns habit details, selected year (defaults to current year), `availableYears`, today's lock status (`todayLog`), polarity-aware stats (`currentStreak`, `bestStreak`, `loggedDays`, `winDays`, `winRatePct`), and all `habit_logs` between `YYYY-01-01` and `YYYY-12-31`.
- `POST /api/habits/{habitKey}/logs/today` — Logs `{ "completed": true | false, "attested": true }` for `today` only; rejects if `attested` is false (`400`) or if already logged today (`409 Conflict`). Past and future dates are read-only in Tab 1.

### Tab 2 — Expenses, Budgets & Alerts
- `GET /api/transactions?month=YYYY-MM&category=...` — List transactions (newest first).
- `POST /api/transactions` — Create manual transaction and trigger `BudgetAlertService`.
- `PUT /api/transactions/{id}` — Update transaction and re-evaluate budget thresholds.
- `DELETE /api/transactions/{id}` — Delete transaction.
- `GET /api/budgets` — List budget limits.
- `PUT /api/budgets/{category}` — Create/update `monthlyLimit` and `warningThresholdPct`.
- `DELETE /api/budgets/{category}` — Deactivate/remove budget limit.
- `GET /api/budgets/summary?month=YYYY-MM` — Per-category spend, limit, utilization %, status (`OK`, `WARNING`, `EXCEEDED`), and monthly total.
- `GET /api/alerts?unacknowledgedOnly=true` — List in-app budget alerts.
- `POST /api/alerts/{id}/ack` — Mark an alert acknowledged.
- `GET /api/push/vapid-public-key` — Return VAPID public key for browser Service Worker registration.
- `POST /api/push/subscriptions` — Register browser Web Push subscription.
- `DELETE /api/push/subscriptions` — Unregister subscription by endpoint.

### Tab 3 — Unified Diary & Google Calendar
- `GET /api/diary/month?month=YYYY-MM` — Lightweight per-day badges for calendar grid (habit counts, daily spend total, mood score, diary presence, Google Calendar event counts if connected).
- `GET /api/diary/{date}` — Full aggregated day view:
  - `calendarEvents[]` (from Google Calendar API if connected, plus `calendarConnected: boolean`)
  - `habits[]` (all active habits with that day's status)
  - `transactions[]` + `dailySpendTotal`
  - `diary` (`workoutSummary`, `workSummary`, `moodScore`, `notes`)
- `PUT /api/diary/{date}` — Upsert manual diary fields for `{date}`.
- `GET /api/integrations/google-calendar/status` — Connection status.
- `GET /api/integrations/google-calendar/connect` — Starts Google OAuth2 authorization flow (`calendar.readonly`).
- `GET /api/integrations/google-calendar/callback` — Exchanges auth code for tokens and redirects to frontend Tab 3.
- `DELETE /api/integrations/google-calendar/disconnect` — Deletes stored OAuth tokens.

### Tab 4 — Voice Router
- `POST /api/voice/parse`
  - Request: `{ "transcript": "string", "referenceDate": "YYYY-MM-DD" }`
  - Backend loads active `habit_definitions` and `budget_limits` categories, calls Gemini Flash (`gemini-2.5-flash`) with `responseMimeType: "application/json"` and strict `responseSchema`.
  - Response (Preview Draft for Confirmation Card):
    ```json
    {
      "targetDate": "2026-12-17",
      "habits": [
        { "habitKey": "workout", "completed": true },
        { "habitKey": "ate_sweet", "completed": false }
      ],
      "transactions": [
        { "txDate": "2026-12-17", "amount": 14.50, "category": "Dining", "merchant": "Chipotle", "notes": "Lunch" }
      ],
      "diary": {
        "workoutSummary": "45 min strength training",
        "workSummary": "Finished Kafka consumer refactor",
        "moodScore": 4,
        "notes": null
      },
      "warnings": []
    }
    ```
- `POST /api/voice/commit`
  - Accepts the user-confirmed (and optionally edited) draft payload.
  - Executes inside a single `@Transactional` boundary: upserts `habit_logs`, inserts `transactions` with `source='VOICE'`, evaluates budget thresholds/alerts, and merges non-null fields into `daily_diary_entries`.

---

## 5. Configuration & Environment Variables (`.env.example`)

```dotenv
# Shared dev-infrastructure PostgreSQL (container hostname on dev-network)
DB_URL=jdbc:postgresql://dev-postgres:5432/life_tracker_db
DB_USERNAME=developer
DB_PASSWORD=replace_with_dev_infrastructure_password

# Frontend / Backend URLs
FRONTEND_ORIGIN=http://localhost:5173
BACKEND_ORIGIN=http://localhost:8080

# Tab 2: Web Push (VAPID keys generated locally)
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:you@example.com

# Tab 3: Google Calendar OAuth2 (read-only)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:8080/api/integrations/google-calendar/callback

# Tab 4: Gemini API
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```
