# Life Tracker — Design & Implementation Decisions (ADRs)

All architectural, data-model, and implementation-level decisions are tracked here. New decisions should append a numbered ADR entry.

---

## ADR-001: Reuse Shared `dev-infrastructure` Instead of Project-Local PostgreSQL
- **Status**: Accepted
- **Context**: `../dev-infrastructure` already provisions a shared `postgres:17` container (`dev-postgres`), external Docker network (`dev-network`), and shared persistent volumes (`postgres-data`, `maven-cache`).
- **Decision**: Life Tracker will not run its own PostgreSQL container. It will connect to `dev-postgres:5432/life_tracker_db` over `dev-network` and mount `maven-cache` inside `.devcontainer`.
- **Consequences**: Lower resource usage, consistent workflow across repos (`pingwatch`, `life-tracker`), and prerequisite that `dev-infrastructure` is running before starting the app.

## ADR-002: VS Code Dev Container with Java 21, Maven, and Node.js
- **Status**: Accepted
- **Context**: The app is a full-stack monorepo (`/backend` Java/Maven + `/frontend` React/Vite) attached to `dev-network`.
- **Decision**: Provide a `.devcontainer/devcontainer.json` (with Java 21, Maven, and Node 22) attached to `--network=dev-network` and mounting `maven-cache`.
- **Consequences**: Zero host runtime setup required; both backend and frontend can be developed and run inside the same container with direct DNS access to `dev-postgres`.

## ADR-003: Backend Stack — Java 21 + Spring Boot 3.4 + Flyway
- **Status**: Accepted
- **Context**: Spring Boot 3.4 offers mature third-party library compatibility (Web Push VAPID, Google OAuth/Calendar, Testcontainers) while preserving Java 21 + Maven + Flyway conventions from `dev-infrastructure` and `pingwatch`.
- **Decision**: Use Spring Boot 3.4, Spring Data JPA, Flyway migrations, and `spring.jpa.hibernate.ddl-auto=validate`.
- **Consequences**: Schema changes are explicit, repeatable, and version-controlled; Hibernate will fail fast if JPA entities drift from Flyway SQL.

## ADR-004: Frontend Stack — React 19 + TypeScript + Vite + Tailwind CSS
- **Status**: Accepted
- **Context**: Fast iteration for interactive calendar/heatmap grids, drawers, progress bars, and Web Speech / Service Worker integration.
- **Decision**: Build `/frontend` with React 19, TypeScript, Vite, and Tailwind CSS.
- **Consequences**: Clean separation from `/backend` via JSON REST APIs; CORS configured for `http://localhost:5173`.

## ADR-005: Configurable Habits with Positive/Negative Polarity & Three-State Logs
- **Status**: Accepted
- **Context**: The initial 10 habits include both desirable habits (Workout, Hydrated, Vitamins, Walk, LeetCode, GitHub Commit) and avoidance habits (Smoke, Drink, Ate Out, Ate Sweet). The user may want to add/edit habits over time.
- **Decision**: Store habits in `habit_definitions` (seeded via Flyway with the 10 habits and `polarity` = `POSITIVE` | `NEGATIVE`). In `habit_logs`, absence of a row means **Unlogged**, `completed = true` means **Yes**, and `completed = false` means **No**.
- **Consequences**: Negative habits display green when explicitly logged `No` and red when logged `Yes`, while unlogged days stay neutral gray. Archiving a habit (`active = false`) preserves historical heatmaps.

## ADR-006: Manual Expense Tracking for v1; Defer Plaid to Separate Project
- **Status**: Accepted
- **Context**: Automated bank aggregation (Plaid) adds external onboarding, webhooks, and reconciliation complexity outside the core personal tracker scope.
- **Decision**: Tab 2 focuses on fast manual expense entry (plus voice-logged expenses from Tab 4) and monthly category budgets. Keep a `source` column (`MANUAL`, `VOICE`) on `transactions` so a future separate ingestion service can feed into the same API/schema cleanly.
- **Consequences**: Faster v1 delivery with clean extension points for a future bank-sync project.

## ADR-007: Dual-Channel Budget Alerts (In-App + Desktop Web Push) with Deduplication
- **Status**: Accepted
- **Context**: Users need immediate visibility when spending approaches (amber, default 80%) or exceeds (red, 100%) a monthly category budget, without receiving repeated push spam on every subsequent transaction.
- **Decision**: Evaluate category spend on every transaction save; persist threshold crossings in `budget_alerts` with a unique constraint on `(category, billing_month, threshold_type)` and fire Web Push notifications via VAPID only on the first crossing per threshold per month.
- **Consequences**: Reliable in-app alert history plus desktop notifications, while remaining noise-free.

## ADR-008: Single-User Local Access Model & Read-Only Google Calendar OAuth2
- **Status**: Accepted
- **Context**: Application is designed for personal local use; full multi-user authentication is unnecessary overhead for v1.
- **Decision**: No application login/JWT in v1. Google Calendar integration uses OAuth2 with `calendar.readonly` scope, storing the single local user's tokens in `google_oauth_tokens`. All secrets live in `.env`.
- **Consequences**: Frictionless local UX; if ever deployed publicly, authentication middleware must be added before exposing externally.

## ADR-009: Two-Step Voice Router (Parse -> Confirmation Card -> Atomic Commit)
- **Status**: Accepted
- **Context**: Speech-to-text and LLM extraction can occasionally mishear amounts, dates, or habit polarity.
- **Decision**: Split voice ingestion into `POST /api/voice/parse` (Gemini Flash structured JSON output aware of current active habits and budget categories) and `POST /api/voice/commit` (single `@Transactional` write across Tabs 1–3 after user confirmation/edits).
- **Consequences**: Prevents bad data from silently entering logs or triggering false budget alerts.

## ADR-010: Incremental Per-Tab Schema Design & Flyway Migrations
- **Status**: Accepted
- **Context**: Defining all tables upfront before deep-diving into each tab's workflows risks premature schema assumptions and unnecessary rework.
- **Decision**: Phase 1 establishes the Dev Container, `life_tracker_db` database, Flyway readiness, Spring Boot + React shells, and the Home Page. Each subsequent tab begins with a requirements/schema discussion followed by its own incremental Flyway migration (`V1__habits.sql`, `V2__expenses_budgets.sql`, `V3__diary_calendar.sql`, etc.).
- **Consequences**: Clean, intentional schemas shaped by real tab requirements and a transparent Flyway history.

## ADR-011: Modular Tab-Based Folder Architecture & Repository/Service Layering
- **Status**: Accepted
- **Context**: As the 5 tabs grow, mixing HTTP calls, validation, shared primitives, and tab-specific widgets inside components degrades maintainability.
- **Decision**:
  - Frontend organizes code into `src/app/`, `src/shared/` (cross-tab `api/`, `components/`, `hooks/`, `types/`, `utils/`), and `src/features/<tab>/` (`pages/`, `components/`, `shared/`, `repositories/`, `services/`, `validators/`, `types/`). All HTTP calls MUST go through `repositories/` via `src/shared/api/httpClient.ts`, orchestrated by `services/`.
  - Backend mirrors this with package-by-feature (`com.govindasb.lifetracker.<tab>.{controller,service,repository,entity,dto,validator}`).
  - Enforced via directory-scoped `AGENTS.md` rules and `.agents/skills/add-tab-feature/SKILL.md`.
- **Consequences**: Clear separation of concerns, strict distinction between shared and tab-local components, and easy testability.

## ADR-012: Dedicated Food & Drink Log Tab (Separate from Binary Habits)
- **Status**: Accepted
- **Context**: Weight-loss tracking requires timestamped multi-entry consumption logs (time, food name, flexible units like plates/bowls/grams/drinks/calories) to derive daily calorie estimates, eating frequency/windows, and weekly/monthly alcohol consumption—which does not fit Tab 1's once-per-day binary habit model.
- **Decision**:
  - Add **Food & Drink Log** (`food`) as a dedicated tab between Habits and Expenses (`Home | Habits | Food | Expenses | Diary | Voice`).
  - Support manual quantity + unit + calorie entry, plus an optional Gemini calorie estimate when calories are left blank.
  - Keep cross-tab habit linkage strictly explicit and deterministic (e.g., entries explicitly marked as `SWEET`, `ALCOHOL`, or `ateOut=true` can directly set the corresponding habit log—no opaque heuristics).
  - Aggregate daily food logs & calorie totals inside Unified Diary and allow Voice Router to log food entries.
- **Consequences**: Rich nutrition and alcohol analytics without complicating Habit Heatmap; Diary and Voice Router gain full visibility into daily intake.

## ADR-013: Habit Tab UX — Single-Habit Focus, Strict Today-Only Attestation & Lock
- **Status**: Accepted
- **Context**: Displaying 10 full-year heatmaps simultaneously causes visual clutter, and allowing unrestricted retroactive edits undermines personal accountability.
- **Decision**:
  - Tab 1 focuses on one selected habit at a time via a dropdown (with `Pending` / `Logged Today` status indicators), paired with a Year selector dropdown (auto-defaulting to current year, listing historical years) and a `+ Create Habit` button.
  - Daily input uses a Yes/No toggle followed by an explicit inline attestation confirmation (`attested: true`) before persisting.
  - Once logged for today, today's input is locked/disabled (`409 Conflict` enforced by backend). Past and future dates are strictly read-only in the Tab 1 UI.
  - Each habit displays polarity-aware Current Streak, Best Streak, and Yearly Win % above its Jan 1 – Dec 31 heatmap.
- **Consequences**: High accountability, zero accidental logs, clean annual heatmap legibility, and clear backend enforcement of the lock rule.

## ADR-014: Food Log Local Date/Time Storage, Calorie Target & Explicit Habit Sync
- **Status**: Accepted
- **Context**: Food entries need accurate daily calorie aggregation, eating-window calculation (first meal -> last meal), and weekly/monthly alcohol tracking without UTC midnight boundary shifts, plus optional Gemini calorie estimation and explicit habit syncing.
- **Decision**:
  - Store `consumed_date DATE` + `consumed_time TIME` in `food_logs` alongside `quantity`, `unit`, `estimated_calories`, `calorie_source`, `category` (`MEAL`, `SNACK`, `SWEET`, `BEVERAGE`, `ALCOHOL`), and `ate_out`.
  - Store the configurable `daily_calorie_target` (default `2000`) in a single-row `food_settings` table.
  - Allow full CRUD (create, edit, delete, any date/time) on food logs (no lock).
  - When logging for `today`, explicitly auto-flag matching Tab 1 habits (`SWEET` -> `ate_sweet`, `ALCOHOL` -> `drink`, `ate_out=true` -> `ate_out`) as `Yes` **only if that habit is not yet logged today**, preserving Tab 1's lock integrity.
  - Provide an optional Gemini Flash calorie estimator (`POST /api/food/estimate-calories`) that degrades gracefully when `GEMINI_API_KEY` is unset.
- **Consequences**: Timezone-safe daily analytics, frictionless editing, zero silent overwrites of locked habits, and optional AI assistance without blocking manual logging.

## ADR-015: Manual Expenses, Monthly Category Budgets & Deduplicated Alerts (MVP)
- **Status**: Accepted
- **Context**: Tab 3 tracks manual expenses against monthly category limits and must alert the user when approaching (`warning_threshold_pct`, default 80%) or exceeding (`100%`) a budget without spamming duplicate notifications.
- **Decision**:
  - Create `budget_limits`, `transactions`, and `budget_alerts` in `V3__expenses_budgets.sql`.
  - Seed 8 editable starter categories (`Groceries`, `Dining`, `Transport`, `Shopping`, `Entertainment`, `Bills & Utilities`, `Health`, `Other`) with editable monthly limits and warning thresholds; users can add or edit categories anytime.
  - Format currency in USD (`$`) for MVP.
  - Evaluate monthly category spend on every transaction create/update/delete and budget limit update. Deduplicate alerts via `UNIQUE(category, billing_month, threshold_type)`; if an edit/delete drops spend back below a threshold, clear the stale alert so future crossings re-trigger accurately.
  - Deliver alerts via dismissible in-app banners plus opt-in browser Desktop Notifications (`Notification` API) triggered on newly crossed thresholds — avoiding VAPID/push-server overhead for a single-user local app (VAPID `push_subscriptions` can be added later if background push is needed).
- **Consequences**: Zero-config desktop + in-app alerts, accurate re-evaluation on edits/deletes, and clean schema without unused tables.

## ADR-016: Unified Diary Aggregation & Lightweight Read-Only Google Calendar OAuth2
- **Status**: Accepted
- **Context**: Tab 4 needs a split-pane monthly calendar + daily side-drawer aggregating Habits (Tab 1), Food & calories (Tab 2), Expenses (Tab 3), manual diary notes/mood, and optional read-only Google Calendar events — without breaking our single-user no-login API design.
- **Decision**:
  - Create `daily_diary_entries` (`log_date PK`, `workout_summary`, `work_summary`, `mood_score` 1..5, `notes`, `updated_at`) and `google_oauth_tokens` (`provider PK`, `access_token`, `refresh_token`, `expires_at`, `updated_at`) in `V4__diary_calendar.sql`.
  - Implement read-only Google Calendar OAuth2 (`scope: https://www.googleapis.com/auth/calendar.readonly`) directly using Spring `RestClient` + persisted token refresh instead of adding `spring-boot-starter-oauth2-client` / Spring Security, preserving the unauthenticated single-user local API.
  - Degrade gracefully when `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` are unset: return `googleCalendarConfigured = false` so the calendar & diary work completely offline while showing clear connection status in the UI.
  - Provide `GET /api/diary/month?month=YYYY-MM` (per-day badges: mood, habit count, food calories, daily spend, diary presence) and `GET /api/diary/day/{date}` + `PUT /api/diary/day/{date}` for the unified day drawer.
- **Consequences**: Full cross-tab daily journal out of the box, zero security-filter friction on existing endpoints, and one-click Google Calendar sync once OAuth credentials are added to `.env`.

## ADR-017: Multiple Timestamped Diary Entries Per Day
- **Status**: Accepted
- **Context**: Users log reflections, workout notes, work updates, and mood shifts at multiple points throughout the day rather than editing a single monolithic record per date.
- **Decision**:
  - Replace single-row-per-date `daily_diary_entries` with multi-row `diary_entries` in `V5__diary_multiple_entries.sql` (`id`, `log_date`, `entry_time`, `entry_type` in `WORKOUT`/`WORK`/`MOOD`/`NOTE`, optional `mood_score` 1..5, `content`, `source` in `MANUAL`/`VOICE`), migrating any existing rows cleanly.
  - Expose full CRUD (`POST /api/diary/entries`, `PUT /api/diary/entries/{id}`, `DELETE /api/diary/entries/{id}`) and return chronological `entries[]` in `GET /api/diary/day/{date}`.
  - Show `diaryCount` and latest `moodScore` on each monthly calendar day cell.
- **Consequences**: Natural journal timeline throughout the day and cleaner Voice Router integration (Phase 6 can append voice diary entries without overwriting earlier notes).

## ADR-018: Voice Router Structured Parsing & Atomic Multi-Tab Commit
- **Status**: Accepted
- **Context**: Tab 5 lets the user speak or type a single natural-language update covering habits, food/drink, expenses, and diary notes, review/edit the extracted items, and save everything atomically across Tabs 1–4.
- **Decision**:
  - No new database tables are required; Voice Router writes directly into `habit_logs`, `food_logs` (`source = VOICE`), `transactions` (`source = VOICE`), and `diary_entries` (`source = VOICE`) inside a single `@Transactional` commit (`POST /api/voice/commit`).
  - `POST /api/voice/parse` sends the transcript plus the user's live active habits, active budget categories, and current local date/time to Gemini Flash (`responseMimeType: application/json`) to extract structured draft items and resolve relative dates ("today"/"yesterday").
  - Habit commits use `HabitService.logIfUnlogged(...)` so already-locked habits are reported in `habitsSkipped` rather than overwritten or failing the batch.
  - Expense commits evaluate monthly budget alerts via `BudgetAlertService` and return any newly `triggeredAlerts` so desktop notifications fire immediately.
  - When `GEMINI_API_KEY` is unset, the UI degrades gracefully with clear guidance and still lets the user compose/test items directly in the Confirmation Card.
- **Consequences**: Zero accidental AI writes (confirmation card safety net), full transactional integrity across all 4 modules, and immediate compatibility with custom habits and budget categories.

---

## Template for Future Decisions

```markdown
## ADR-XXX: <Short Title>
- **Status**: Proposed | Accepted | Superseded
- **Context**: What problem or constraint prompted this decision?
- **Decision**: What did we choose?
- **Consequences**: What trade-offs or follow-ups follow from this?
```
