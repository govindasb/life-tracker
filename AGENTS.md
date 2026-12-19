# Life Tracker — Engineering & Agent Guidelines

## Stack & Infrastructure Rules

- **Backend**: Java 21, Spring Boot 3.4, Spring Web, Spring Data JPA, Spring Validation, Flyway, Maven (`groupId: com.govindasb`, `artifactId: life-tracker`).
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS.
- **Database**: Shared `dev-postgres` (`postgres:17`) from `../dev-infrastructure` over external Docker network `dev-network`, using dedicated database `life_tracker_db`.
  - **Never** add a standalone PostgreSQL container in this repo.
  - **Always** mount `maven-cache` to `/root/.m2/repository` in `.devcontainer/devcontainer.json`.
  - **Always** keep `spring.jpa.hibernate.ddl-auto=validate` and evolve schema strictly via versioned Flyway scripts (`backend/src/main/resources/db/migration/V{N}__{description}.sql`).
- **Secrets**: Never commit `.env` files, API keys, VAPID private keys, or OAuth secrets. Document every required variable in `.env.example`.

## Documentation & Workflow Discipline

- **Phase-Wise Tab Workflow**: For each tab (`habits`, `food`, `expenses`, `diary`, `voice`), ALWAYS discuss and finalize data models, requirements, and schema with the user first, then add the tab's Flyway migration, backend slice, and frontend UI (see `.agents/skills/add-tab-feature/SKILL.md`).
- **Directory-Scoped Rules**: Follow [frontend/AGENTS.md](frontend/AGENTS.md) for React feature layering and [backend/AGENTS.md](backend/AGENTS.md) for Spring Boot package-by-feature rules.
- Any non-trivial design choice, schema change, library selection, or implementation tradeoff **must** be recorded in [docs/DECISIONS.md](docs/DECISIONS.md) as a numbered ADR.
- Keep [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) synchronized with implemented entities, endpoints, and integration flows.
- Update [docs/ROADMAP.md](docs/ROADMAP.md) phase checklists as milestones are completed.

## Quality & Verification

- Backend changes must compile cleanly and pass `./mvnw test`.
- Frontend changes must pass TypeScript type-checking (`npm run build`).
- Prefer small, vertical, verifiable phases aligned with `docs/ROADMAP.md`.
