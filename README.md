# Life Tracker

Personal life-tracking web application combining daily habit heatmaps, manual expense and budget tracking with alerts, a unified calendar diary with Google Calendar sync, and a voice-driven multi-tab input router.

## Architecture Overview

Life Tracker follows the local development architecture defined in [`dev-infrastructure`](../dev-infrastructure/README.md):

- **Shared Database Server**: Connects to the shared `dev-postgres` (`postgres:17`) container over the external `dev-network` Docker bridge network using a dedicated database (`life_tracker_db`).
- **No Duplicate Infrastructure**: Does not bundle its own PostgreSQL container.
- **Shared Build Cache**: Mounts the shared `maven-cache` Docker volume inside the project Dev Container.
- **Schema Management**: Managed exclusively via Flyway migrations (`spring.jpa.hibernate.ddl-auto=validate`).

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.4, Spring Data JPA, Flyway, Maven |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Database | PostgreSQL 17 (shared `dev-postgres`, database `life_tracker_db`) |
| Alerts | In-app alerts + Browser Web Push (VAPID) |
| Integrations | Google Calendar API (read-only OAuth2), Gemini Flash API (structured JSON parsing), Browser Web Speech API |
| Dev Environment | Docker + VS Code Dev Containers on `dev-network` |

## Repository Structure (Planned)

```text
life-tracker/
├── .devcontainer/          # Java 21 + Maven + Node 22 dev container on dev-network
├── backend/                # Spring Boot 3.4 API & Flyway migrations
├── frontend/               # React + TypeScript + Vite + Tailwind SPA
├── docs/
│   ├── ARCHITECTURE.md     # System design, DB schema, API contracts, Voice JSON schema
│   ├── DECISIONS.md        # Architecture & implementation decision log (ADRs)
│   └── ROADMAP.md          # Phased build plan & verification milestones
├── AGENTS.md               # Engineering conventions and documentation rules
├── .env.example            # Template for local environment variables
└── README.md
```

## Prerequisites

1. Start the shared infrastructure from `../dev-infrastructure`:
   ```bash
   cd ../dev-infrastructure
   ./setup.sh
   ```
2. Create the dedicated `life_tracker_db` database inside `dev-postgres` (documented in [docs/ROADMAP.md](docs/ROADMAP.md) during Phase 1).
3. Copy `.env.example` to `.env` and fill in local credentials and API keys.
4. Open `life-tracker` in VS Code and select **Dev Containers: Reopen in Container**.

## Documentation

- [System Architecture & Contracts](docs/ARCHITECTURE.md)
- [Decision Log (ADRs)](docs/DECISIONS.md)
- [Phased Build Roadmap](docs/ROADMAP.md)
- [Agent & Contributor Guidelines](AGENTS.md)
