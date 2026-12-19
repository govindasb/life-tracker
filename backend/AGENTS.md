# Backend Rules (`life-tracker/backend`)

## Architecture & Package Structure

Mirror the frontend's tab/feature modular structure using **package-by-feature** under `com.govindasb.lifetracker`:

```text
src/main/java/com/govindasb/lifetracker/
├── common/                  # Shared cross-cutting code (config, exception handling, health, base DTOs)
├── habits/                  # Tab 1: controller, service, repository, entity, dto, validator
├── food/                    # Tab 2: controller, service, repository, entity, dto, validator
├── expenses/                # Tab 3: controller, service, repository, entity, dto, validator
├── diary/                   # Tab 4: controller, service, repository, entity, dto, validator
└── voice/                   # Tab 5: controller, service, repository, dto, validator
```

## Non-Negotiable Rules

1. **Layer Boundaries**: `controller -> service -> repository`. Controllers handle HTTP mapping and request validation only; business logic and `@Transactional` boundaries live in `service`.
2. **DTO Isolation**: Never expose JPA `@Entity` classes directly from REST controllers. Always map to/from explicit request/response DTO records.
3. **Incremental Flyway Migrations**:
   - Keep `spring.jpa.hibernate.ddl-auto=validate`.
   - Every schema addition/change MUST be a new versioned Flyway migration under `src/main/resources/db/migration/V{N}__{snake_case_description}.sql`.
   - Never edit a migration file that has already been applied.
4. **Shared Database Compliance**: Always connect to `dev-postgres` (`life_tracker_db`) using `${DB_URL}`, `${DB_USERNAME}`, `${DB_PASSWORD}` from environment variables. Never hardcode credentials or spin up a duplicate Postgres container.
5. **Error Handling**: Throw domain exceptions handled centrally in `common/exception/GlobalExceptionHandler` returning a consistent JSON error payload (`code`, `message`, `fieldErrors`, `timestamp`).
6. **Verification**: Backend changes must pass `./mvnw test` cleanly.
