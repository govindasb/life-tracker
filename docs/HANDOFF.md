# Life Tracker — Project Handoff & Context Summary

> **For any AI coding agent or developer resuming this repo:** Read `AGENTS.md`, `backend/AGENTS.md`, `frontend/AGENTS.md`, `docs/DECISIONS.md`, and this file before making changes.

---

## 1. Current State (All 6 Phases Complete)

Life Tracker is a single-user local full-stack personal tracking application (no login/JWT) running on a shared Docker PostgreSQL network (`dev-network` / `dev-postgres`).

| Tab | Module | Key Capabilities | Status |
|---|---|---|---|
| **Home** | `app/` + `common/system` | Live backend/DB status indicator, module cards, navigation | Active |
| **Tab 1 — Habits** | `habits` | Configurable daily Yes/No habits (10 seeded + custom creation), positive/negative polarity, strict Today-only inline attestation & lock (`409` enforced), streaks/win %, Jan 1 – Dec 31 yearly heatmap with auto year rollover | Active |
| **Tab 2 — Food & Drink** | `food` | Timestamped food/drink log (local `DATE` + `TIME`), flexible units (`PLATE`, `BOWL`, `CUP`, `PIECE`, `SERVING`, `GRAMS`, `ML`, `DRINK`, `KCAL`), categories (`MEAL`, `SNACK`, `SWEET`, `BEVERAGE`, `ALCOHOL`, `OTHER`), editable daily calorie target (`2000 kcal` default), eating window, 7-day averages, weekly/monthly alcohol totals, optional Gemini AI calorie estimator, explicit habit sync for Today (`SWEET` → `ate_sweet`, `ALCOHOL` → `drink`, `ateOut` → `ate_out`) without overriding locked habits | Active |
| **Tab 3 — Expenses** | `expenses` | Manual expense CRUD, 8 editable starter monthly category budgets (+ custom categories), green/amber/red progress bars, deduplicated `WARNING` (80%) & `EXCEEDED` (100%) alerts with stale-alert cleanup on edit/delete, dismissible banners + opt-in browser Desktop Notifications (`Notification` API) | Active |
| **Tab 4 — Unified Diary** | `diary` | Split-pane monthly calendar (mood, diary count, habits, calories, spend badges) + daily drawer with **multiple timestamped journal entries per day** (`NOTE`, `WORKOUT`, `WORK`, `MOOD` + optional 1–5 mood score), cross-tab daily aggregation (Habits, Food, Expenses), and optional read-only Google Calendar OAuth2 sync (`calendar.readonly`) | Active |
| **Tab 5 — Voice Router** | `voice` | Browser Web Speech API capture + text input + sample prompts → Gemini structured JSON parser (fed live active habits & budget categories + relative date resolution) → editable 4-section Confirmation Card → single `@Transactional` commit across Tabs 1–4 | Active |

---

## 2. Database & Flyway Migrations

- **Server**: Shared `dev-postgres` (`postgres:17`) on external Docker network `dev-network`. Never add a duplicate Postgres container.
- **Database**: `life_tracker_db` (created idempotently by `scripts/init-db.sh`).
- **Hibernate mode**: `spring.jpa.hibernate.ddl-auto=validate` — every schema change MUST be an incremental Flyway migration (`V{n}__*.sql`), never modifying applied migrations.
- **Applied migrations (`backend/src/main/resources/db/migration/`)**:
  1. `V1__habits.sql` — `habit_definitions` (10 seeded) & `habit_logs`
  2. `V2__food_logs.sql` — `food_logs` & singleton `food_settings`
  3. `V3__expenses_budgets.sql` — `budget_limits` (8 seeded), `transactions`, `budget_alerts`
  4. `V4__diary_calendar.sql` — `daily_diary_entries` (superseded by V5) & `google_oauth_tokens`
  5. `V5__diary_multiple_entries.sql` — `diary_entries` (migrates rows from `daily_diary_entries` and drops it)

---

## 3. Running, Building & Testing Locally

The host machine does not require local `java`, `mvn`, or `node`; all builds and tests run via the `life-tracker-dev:local` Docker image (built from `.devcontainer/Dockerfile`, Java 21 + Maven 3.9 + Node 22).

### Start / Stop the App
```bash
# Prerequisites: ../dev-infrastructure Postgres (`dev-postgres`) must be running on `dev-network`
./scripts/start.sh   # Frontend: http://localhost:5173 | Backend: http://localhost:8081
./scripts/stop.sh
```

> **Note on Port 8081**: `scripts/start.sh` defaults `BACKEND_PORT=8081` (mapped to container port `8080`) to avoid colliding with port `8080` on the host. `VITE_API_BASE_URL` is automatically wired to `http://localhost:8081`.

### Run Backend Tests (25/25 passing)
```bash
docker run --rm --network=dev-network \
  -v "$(pwd)":/workspace \
  -v maven-cache:/root/.m2/repository \
  -w /workspace/backend \
  life-tracker-dev:local mvn test
```

### Build Frontend Bundle
```bash
docker run --rm \
  -v "$(pwd)":/workspace \
  -w /workspace/frontend \
  life-tracker-dev:local npm run build
```

---

## 4. Local Environment Variables (`.env`)

`.env` is git-ignored (template in `.env.example`) and loaded automatically by `scripts/start.sh` alongside `../dev-infrastructure/.env`.

| Variable | Required? | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Optional (needed for AI features) | Google AI Studio key (`https://aistudio.google.com/apikey`) for Voice Router parsing & Food calorie estimation |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.5-flash-lite` (`gemini-2.5-flash` is retired for new keys) |
| `GOOGLE_CLIENT_ID` | Optional | Google Cloud OAuth2 Client ID for read-only Calendar sync in Diary |
| `GOOGLE_CLIENT_SECRET` | Optional | Google Cloud OAuth2 Client Secret |
| `GOOGLE_REDIRECT_URI` | Optional | Defaults to `http://localhost:8081/api/integrations/google-calendar/callback` |

---

## 5. Architecture & Strict Layering Rules

- **Frontend (`frontend/AGENTS.md`)**:
  - `pages/components` → `services` → `repositories` → `src/shared/api/httpClient.ts`. Never call `fetch` directly from UI components.
  - Keep `src/shared/` strictly cross-tab; keep each feature self-contained under `src/features/<tab>/{pages,components,shared,repositories,services,validators,types}`.
- **Backend (`backend/AGENTS.md`)**:
  - Package-by-feature (`habits`, `food`, `expenses`, `diary`, `voice`, `common`) with `controller` → `service` → `repository` → `entity`/`dto`. Never expose JPA entities directly.
- **Documentation & Workflow**:
  - Follow `.agents/skills/add-tab-feature/SKILL.md` (discuss schema first → Flyway migration → backend → frontend → verify).
  - Record significant architecture/product choices as ADRs in `docs/DECISIONS.md`.

---

## 6. Key Gotchas & Implementation Details

- **Gemini Model**: Use `gemini-3.5-flash-lite` (not `gemini-2.5-flash`, which returns `404 Not Found` for newer API keys).
- **HTML Number Inputs**: Always use `step="any"` on decimal inputs with `min="0.01"` (e.g., food quantity, dollar amounts); `min="0.01"` + `step="0.25"` rejects whole numbers in HTML5 validation.
- **JPA Lazy Fetch**: `HabitLog.habit` is `FetchType.LAZY` and `spring.jpa.open-in-view=false`; use `JOIN FETCH` queries (e.g., `findWithHabitByLogDate`) when reading habits across modules.
- **No Spring Security Starter**: Google Calendar OAuth2 is handled directly via `RestClient` + persisted token refresh (`GoogleCalendarService`) so `/api/**` stays unauthenticated for single-user local use.
- **PostgreSQL `ddl-auto=validate`**: Use `VARCHAR(n)` (not `CHAR(n)`/`bpchar`) for string columns and `Short` for `SMALLINT` columns.
- **Voice Habit Sync**: Voice commits call `HabitService.logIfUnlogged(...)` so already-locked daily habits are skipped and reported rather than overwritten.

---

## 7. Potential Future Enhancements

- External bank/card transaction ingestion (separate Plaid project or CSV/OFX import & Apple Pay webhook)
- Export / analytics reports (monthly CSV/PDF summaries, weight/calorie trend charts)
- Background Web Push via VAPID (`push_subscriptions`) if offline browser alerts are ever needed
- Multi-device deployment / authentication if hosted beyond localhost
