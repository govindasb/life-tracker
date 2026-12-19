---
name: db-migration
description: >-
  Runbook for adding and validating Flyway PostgreSQL migrations in Life Tracker
  against the shared dev-infrastructure PostgreSQL instance (life_tracker_db).
  Use whenever creating or modifying database tables, columns, indexes, or seed data.
---

# Flyway Database Migration Runbook

## Rules
- Never modify an already-applied migration file. Always create a new `V{N}__{snake_case_description}.sql` file.
- Keep `spring.jpa.hibernate.ddl-auto=validate` in `backend/src/main/resources/application.yaml`.
- Target PostgreSQL 17 syntax (`BIGSERIAL`, `TIMESTAMPTZ`, `NUMERIC(12,2)`, `CHECK` constraints).

## Steps
1. Check existing files in `backend/src/main/resources/db/migration/` to pick the next sequential version `V{N}`.
2. Create `V{N}__{description}.sql` with explicit primary keys, foreign keys, `NOT NULL` constraints, unique constraints, and indexes for expected query patterns.
3. Add or update matching JPA entities under `backend/src/main/java/com/govindasb/lifetracker/<feature>/entity/`.
4. Ensure shared `dev-postgres` is running (`../dev-infrastructure/start.sh`) and `life_tracker_db` exists (`./scripts/init-db.sh`).
5. Validate migration and JPA entity mapping by running the backend test suite or booting the Spring Boot app against `life_tracker_db`:
   ```bash
   cd backend && ./mvnw test
   ```
6. Document schema changes in `docs/ARCHITECTURE.md` (and `docs/DECISIONS.md` if an architectural tradeoff was made).
