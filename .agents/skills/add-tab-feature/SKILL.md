---
name: add-tab-feature
description: >-
  Step-by-step workflow for designing and implementing a tab feature in Life Tracker
  (habits, expenses, diary, or voice). Use whenever starting or implementing any tab
  or major feature slice.
---

# Add Tab Feature Workflow

Follow this exact sequence for each tab in Life Tracker. Do **not** skip Step 1.

## Step 1: Discuss & Finalize Data Models & Schema
1. Review the tab's requirements in `docs/ARCHITECTURE.md` and `docs/ROADMAP.md`.
2. Confirm any open business rules, edge cases, fields, and API payloads with the user before writing code.
3. Update `docs/ARCHITECTURE.md` with the finalized schema and REST contract, and append any new design choices to `docs/DECISIONS.md`.

## Step 2: Database Migration
1. Follow the `db-migration` skill to add the next versioned Flyway migration under `backend/src/main/resources/db/migration/V{N}__{tab_name}.sql`.
2. Verify all constraints, indexes, and seed data (if any).

## Step 3: Backend Feature Slice
Under `backend/src/main/java/com/govindasb/lifetracker/<tab>/`, create:
- `entity/` — JPA entities matching the Flyway migration (`ddl-auto=validate`).
- `repository/` — Spring Data JPA repositories.
- `dto/` — Java records for API requests and responses.
- `validator/` — Domain validation logic (if beyond bean validation annotations).
- `service/` — Business logic and `@Transactional` boundaries.
- `controller/` — Thin REST endpoints.
- Unit & slice tests under `backend/src/test/java/com/govindasb/lifetracker/<tab>/`.

## Step 4: Frontend Tab Feature Slice
Under `frontend/src/features/<tab>/`, strictly separate responsibilities:
- `types/` — Domain models/classes and API DTO interfaces.
- `validators/` — Client-side input/form validation.
- `repositories/` — HTTP calls ONLY (using `src/shared/api/httpClient.ts`).
- `services/` — Calls validators & repositories, maps DTOs to domain types.
- `shared/` — Sub-components/helpers reused only inside this tab.
- `components/` — Individual UI widgets for this tab.
- `pages/` — Tab entry page component wired into `src/app/`.
- Promote truly generic UI primitives to `src/shared/components/` only when domain-agnostic or reused across 2+ tabs.

## Step 5: Verify & Update Docs
1. Run backend tests (`./mvnw test`) and confirm Flyway + Hibernate validation succeed.
2. Run frontend build (`npm run build`) and confirm zero TypeScript errors.
3. Check off completed tasks in `docs/ROADMAP.md`.
