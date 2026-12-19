# Life Tracker — Phased Build Roadmap

Each feature tab follows the `add-tab-feature` workflow: **Discuss data models & schema -> Flyway migration -> Backend slice -> Frontend UI -> Verify**.

## Phase 1: Foundation, Dev Container & Home Page Shell ✅
**Goal**: Working Dev Container attached to `dev-network`, `life_tracker_db` initialized on shared `dev-postgres`, Flyway ready, and React Home Page communicating with Spring Boot over CORS using the modular repository/service architecture.

- [x] Add `.devcontainer/devcontainer.json` & `.devcontainer/Dockerfile` (Java 21 + Maven + Node 22, `--network=dev-network`, `maven-cache` volume).
- [x] Add `.env.example`, `.gitignore`, and idempotent `scripts/init-db.sh` for creating `life_tracker_db` on `dev-postgres`.
- [x] Add Antigravity rules (`frontend/AGENTS.md`, `backend/AGENTS.md`) and skills (`add-tab-feature`, `db-migration`).
- [x] Scaffold `/backend` (Spring Boot 3.4, Java 21, Maven, JPA, Flyway, Validation, Actuator, CORS, `GlobalExceptionHandler`, `/api/system/status`).
- [x] Scaffold `/frontend` (React 19, TypeScript, Vite, Tailwind CSS) with `src/app/`, `src/shared/` (`api/httpClient.ts`, shared UI components), Home Page dashboard shell, navigation across the 4 tabs (`Home`, `Habits`, `Expenses`, `Diary`, `Voice`), and live backend/DB status indicator via repository -> service layers.
- [x] **Verification**: Backend compiles & tests pass, connects to `life_tracker_db` with Flyway enabled, and frontend builds cleanly (`npm run build`).

## Phase 2: Tab 1 — Yearly Habit Heatmap (Jan 1 – Dec 31) ✅
- [x] **Schema & Model Discussion**: Confirmed `habit_definitions` & `habit_logs`, polarity rules, strict Today-only attestation & lock, read-only past/future dates, and yearly stats (ADR-013).
- [x] **Migration**: Added `V1__habits.sql` (`habit_definitions` + seeded 10 habits + `habit_logs`).
- [x] **Backend**: `habits` feature slice (`entity`, `repository`, `dto`, `validator`, `service`, `controller`) + unit & MockMvc tests.
- [x] **Frontend**: `features/habits/` (`types`, `validators`, `repositories`, `services`, `shared`, `components`, `pages`) — Habit dropdown with today status, Year selector (auto-rollover Jan 1), Today Yes/No check-in with inline attestation & lock, streaks/win-rate stats, read-only Jan 1 – Dec 31 heatmap, and Create Habit modal.
- [x] **Verification**: `mvn test` (6/6), `npm run build`, Flyway `V1__habits.sql` + Hibernate `ddl-auto=validate`, and live API checks passed.

## Phase 3: Tab 2 — Food & Drink Log (Nutrition & Alcohol Insights) ✅
- [x] **Schema & Model Discussion**: Confirmed `food_logs` & `food_settings` tables, flexible units (`PLATE`, `BOWL`, `CUP`, `PIECE`, `SERVING`, `GRAMS`, `ML`, `DRINK`, `KCAL`), categories (`MEAL`, `SNACK`, `SWEET`, `BEVERAGE`, `ALCOHOL`, `OTHER`), configurable daily calorie target (default `2000 kcal`), optional Gemini Flash estimation, and explicit habit-flagging rules (ADR-014).
- [x] **Migration**: Added `V2__food_logs.sql`.
- [x] **Backend**: `food` feature slice + `FoodInsightsCalculator` (daily calories, eating window, 7-day averages, weekly/monthly alcohol totals) + `GeminiCalorieEstimator` + explicit habit sync + unit & MockMvc tests.
- [x] **Frontend**: `features/food/` — Date header with editable daily target, calorie progress card, 4-card nutrition/alcohol insights strip, daily timeline with edit/delete, and Add/Edit modal with optional "Estimate with AI".
- [x] **Verification**: `mvn test` (13/13), `npm run build`, Flyway `V2__food_logs.sql` + Hibernate `ddl-auto=validate`, and live `/api/food/day` verification passed.

## Phase 4: Tab 3 — Manual Expenses, Budgets & Alerts ✅
- [x] **Schema & Model Discussion**: Approved MVP schema (`budget_limits`, `transactions`, `budget_alerts`), 8 editable starter categories, USD currency formatting, deduplicated 80%/100% alerts, and browser Desktop Notification alerts (ADR-015).
- [x] **Migration**: Added `V3__expenses_budgets.sql` (`budget_limits` + seeded starter categories, `transactions`, `budget_alerts`).
- [x] **Backend**: `expenses` feature slice + `BudgetAlertService` (automatic threshold evaluation, deduplication & stale alert cleanup on edit/delete) + unit & MockMvc tests.
- [x] **Frontend**: `features/expenses/` — Month switcher, Desktop Alerts toggle, dismissible alert banner, monthly summary strip, interactive category budget progress cards (green -> amber -> red), searchable/filterable transactions table, and Add/Edit modals for expenses & budgets.
- [x] **Verification**: `mvn test` (19/19), `npm run build`, Flyway `V3__expenses_budgets.sql` + Hibernate `ddl-auto=validate`, and live `/api/expenses/month` verification passed.

## Phase 5: Tab 4 — Unified Diary & Read-Only Google Calendar Sync ✅
- [x] **Schema & Model Discussion**: Approved `daily_diary_entries` & `google_oauth_tokens` schema, 1–5 mood scale, cross-tab aggregation, and lightweight read-only Google Calendar OAuth2 via `RestClient` (ADR-016).
- [x] **Migration**: Added `V4__diary_calendar.sql` (`daily_diary_entries`, `google_oauth_tokens`).
- [x] **Backend**: `diary` feature slice (`DiaryService` aggregating Habits, Food, Expenses, Diary & Google Calendar + `GoogleCalendarService` + controllers) + unit & MockMvc tests.
- [x] **Frontend**: `features/diary/` — Split-pane monthly calendar with activity/mood badges + daily drawer combining Journal & Mood editor, Google Calendar events, Habits, Food & Calories, and Expenses.
- [x] **Verification**: `mvn test` (23/23), `npm run build`, Flyway `V4__diary_calendar.sql` + Hibernate `ddl-auto=validate`, and live `/api/diary/month` & `/api/diary/day/{date}` verification passed.

## Phase 6: Tab 5 — Voice Router (Speech -> Gemini Flash -> Multi-Tab Commit) ✅
- [x] **Schema & Contract**: Confirmed no new tables required; commits directly to `habit_logs`, `food_logs` (`VOICE`), `transactions` (`VOICE`), and `diary_entries` (`VOICE`) atomically (ADR-018).
- [x] **Backend**: `voice` feature slice (`VoiceParsingService` using Gemini Flash structured JSON with live active habits/categories & relative date resolution + `@Transactional` `VoiceCommitService` + `VoiceController`) + unit & MockMvc tests.
- [x] **Frontend**: `features/voice/` — Browser Web Speech API capture with text fallback & sample prompts, fully editable 4-section Confirmation Card (Habits, Food, Expenses, Diary), atomic Confirm & Save All, and budget alert notifications.
- [x] **Verification**: `mvn test` (25/25), `npm run build`, and live `/api/voice/status` verification passed.
