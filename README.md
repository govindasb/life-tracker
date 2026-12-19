# Life Tracker

Personal life-tracking web application combining daily habit heatmaps, food & nutrition logging, manual expense and budget tracking with alerts, a unified multi-entry calendar diary with optional Google Calendar sync, and a voice-driven multi-tab AI router.

## Features (All 6 Phases Complete)

- **Tab 1 — Habit Heatmap**: Configurable daily Yes/No habits (10 seeded + custom habits), positive/negative color polarity, strict Today-only attestation & lock, streaks/win %, and Jan 1 – Dec 31 yearly heatmap with automatic year rollover.
- **Tab 2 — Food & Drink Log**: Timestamped food/drink consumption log with flexible units (`plate`, `bowl`, `cup`, `g`, `ml`, `drink`, `kcal`, etc.), configurable daily calorie target, eating window & 7-day trends, weekly/monthly alcohol totals, explicit habit syncing, and optional Gemini AI calorie estimation.
- **Tab 3 — Expenses & Budgets**: Manual expense tracking, editable monthly category budgets, green/amber/red progress bars, deduplicated `80%` warning & `100%` exceeded alerts, and opt-in browser Desktop Notifications.
- **Tab 4 — Unified Diary**: Split-pane monthly calendar + daily drawer supporting multiple timestamped journal entries per day (`Note`, `Workout`, `Work`, `Mood` 1–5), cross-tab daily aggregation (Habits, Food, Expenses), and optional read-only Google Calendar OAuth2 sync.
- **Tab 5 — Voice Router**: Browser Web Speech API capture (with text fallback) → Gemini structured JSON parsing → editable Confirmation Card → single `@Transactional` commit across Tabs 1–4.

## Architecture Overview

Life Tracker follows the shared local development architecture from [`dev-infrastructure`](../dev-infrastructure/README.md):

- **Shared Database Server**: Connects to the shared `dev-postgres` (`postgres:17`) container over the external `dev-network` Docker bridge network using a dedicated database (`life_tracker_db`).
- **No Duplicate Infrastructure**: Does not bundle its own PostgreSQL container.
- **Shared Build Cache**: Mounts the shared `maven-cache` Docker volume inside the project Dev Container.
- **Schema Management**: Managed exclusively via incremental Flyway migrations (`V1`–`V5`, `spring.jpa.hibernate.ddl-auto=validate`).

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.4, Spring Data JPA, Flyway, Maven |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Database | PostgreSQL 17 (shared `dev-postgres`, database `life_tracker_db`) |
| Alerts | In-app dismissible banners + Browser Desktop Notifications (`Notification` API) |
| Integrations | Gemini API (`gemini-3.5-flash-lite` structured JSON), Google Calendar API (read-only OAuth2), Browser Web Speech API |
| Dev Environment | Docker + VS Code Dev Containers on `dev-network` |

## Repository Structure

```text
life-tracker/
├── .agents/skills/         # Reusable agent workflows (add-tab-feature, db-migration)
├── .devcontainer/          # Java 21 + Maven + Node 22 dev container on dev-network
├── backend/                # Spring Boot 3.4 API & Flyway migrations (V1–V5)
├── frontend/               # React + TypeScript + Vite + Tailwind modular feature slices
├── scripts/                # init-db.sh, start.sh, stop.sh
├── docs/
│   ├── HANDOFF.md          # Complete project handoff & quick context for resuming work
│   ├── ARCHITECTURE.md     # System design, DB schema, API contracts
│   ├── DECISIONS.md        # Architecture & implementation decision log (ADR-001..018)
│   └── ROADMAP.md          # Phased build plan & verification milestones
├── AGENTS.md               # Root engineering conventions (plus backend/ & frontend/ AGENTS.md)
├── .env.example            # Template for local environment variables
└── README.md
```

## Quick Start

1. Start the shared PostgreSQL infrastructure from `../dev-infrastructure`:
   ```bash
   cd ../dev-infrastructure
   ./setup.sh
   ```
2. Copy `.env.example` to `.env` and (optionally) add your `GEMINI_API_KEY` (from `https://aistudio.google.com/apikey`) and/or Google Calendar OAuth2 credentials:
   ```bash
   cp .env.example .env
   ```
3. Start the app (initializes `life_tracker_db`, runs Flyway migrations, and launches backend + frontend containers):
   ```bash
   ./scripts/start.sh
   ```
   - **Frontend**: `http://localhost:5173`
   - **Backend**: `http://localhost:8081/api/system/status`
4. Stop the app anytime:
   ```bash
   ./scripts/stop.sh
   ```

## Resuming with Any AI Coding Agent / LLM

To continue development in a fresh conversation with any LLM or coding agent (Antigravity, Claude Code, Cursor, Codex, etc.), open this repository and start with:

```text
Read AGENTS.md, docs/HANDOFF.md, and docs/DECISIONS.md to get full context, then let's work on <next feature>.
```

## Documentation

- [Project Handoff & Context Summary](docs/HANDOFF.md)
- [System Architecture & Contracts](docs/ARCHITECTURE.md)
- [Decision Log (ADRs)](docs/DECISIONS.md)
- [Phased Build Roadmap](docs/ROADMAP.md)
- [Agent & Contributor Guidelines](AGENTS.md)
