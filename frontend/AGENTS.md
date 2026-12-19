# Frontend Rules (`life-tracker/frontend`)

## Architecture & Layering (Strictly Enforced)

All React code MUST follow a feature-based (one folder per tab) layered architecture:

```text
src/
├── app/                     # App shell, navigation, Home page, routes
│   ├── repositories/        # Shell-level HTTP calls (e.g., health/status)
│   ├── services/            # Shell-level business logic
│   └── types/               # Shell-level types
├── shared/                  # Truly cross-tab reusable code ONLY
│   ├── api/                 # Base HTTP client (httpClient.ts, ApiError)
│   ├── components/          # Generic UI primitives (Button, Card, Modal, Badge, Drawer)
│   ├── hooks/               # Generic hooks reused across 2+ tabs
│   ├── types/               # Cross-tab shared types
│   └── utils/               # Pure helpers (dates, currency, formatting)
└── features/<tab>/          # habits | food | expenses | diary | voice
    ├── pages/               # Tab entry page component(s)
    ├── components/          # UI components specific to this tab
    ├── shared/              # Helpers/sub-components shared ONLY inside this tab
    ├── repositories/        # ALL HTTP requests for this tab (via src/shared/api)
    ├── services/            # Tab business logic, validation orchestration, DTO mapping
    ├── validators/          # Input & form validation functions
    └── types/               # Tab domain models (classes/interfaces) & API DTOs
```

## Non-Negotiable Rules

1. **Repository-Only HTTP Calls**: UI components, pages, hooks, and services MUST NEVER call `fetch` or `axios` directly. Every HTTP call lives in a `repositories/` file and delegates to `src/shared/api/httpClient.ts`.
2. **Service Layer Orchestration**: Components call `services/` (never `repositories/` directly) so validation (`validators/`), DTO-to-model mapping (`types/`), and error handling stay out of JSX.
3. **Strict Shared vs. Individual Separation**:
   - Place a component/helper in `src/shared/` ONLY if it is genuinely domain-agnostic or reused across 2+ tabs.
   - Place tab-only reusable helpers/sub-components in `src/features/<tab>/shared/`.
   - Place single-purpose tab UI widgets in `src/features/<tab>/components/`.
4. **No Cross-Feature Deep Imports**: A feature may only import from `src/shared/` or another feature's explicit public surface (`types/` or `services/`), never its internal `components/` or `repositories/`.
5. **Typed Domain Models**: Define request/response DTOs and domain models explicitly under `types/`. Avoid `any`.
6. **Verification**: Run `npm run build` (TypeScript + Vite) after every frontend change.
