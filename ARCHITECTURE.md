# BusinessOS — Target Architecture

**Status:** proposed; implementation not started.

## Direction
Start with a **modular monolith** and clear domain boundaries. Split services only when scale, ownership or deployment needs justify the operational cost.

## Logical design
```text
Web / PWA: Public site | Owner/Admin | Staff | Customer
                         │ HTTPS
                         ▼
              Versioned Application API
  Identity | Organizations | Authorization | Tenant context
  CRM | Projects | Orders/Invoices | Inventory | Content
  Support | Learning | Analytics | AI gateway | Workflows
                         │
          PostgreSQL | Private object storage
             Queue/worker | Provider adapters
```

## Stack candidates (decision pending proof-of-concept)
| Layer | Candidate | Notes |
|---|---|---|
| Frontend | TypeScript + React or accessible web components | Evaluate maintainability and hosting |
| API | FastAPI or Node.js/TypeScript | Select one backend |
| Database | PostgreSQL | Production system of record |
| Local prototype | SQLite | Development only |
| Jobs | Redis-compatible or managed queue | Add when needed |
| Files | S3-compatible private object storage | Tenant-scoped signed links |
| CI | GitHub Actions | Lint, typecheck, tests, scans |
| AI | Provider-neutral gateway; local Ollama where viable | Permission and approval checks |

Final selection depends on cost, maintainability, hosting, performance and the owner's Windows/Android workflow.

## Domain boundaries
Identity (credentials/sessions/MFA); Organizations (tenants/memberships); Authorization (roles/scopes); CRM; Work management; Finance operations; Commerce/inventory; Content/publishing; Communications; AI/automation; Platform operations (audit/backups/observability). Each module owns its business rules and data access.

## Multi-tenancy
Tenant context must come from validated authenticated membership, never from an untrusted client tenant ID. Scope every query, write, export, file, cache key, notification and queued job. Add cross-tenant denial tests. Consider PostgreSQL row-level security as defense in depth. Audit and time-limit platform support access.

## API
Version public endpoints (e.g. `/api/v1`); validate inputs; stable errors; pagination and rate limits; idempotency keys for financial/external side effects; OpenAPI contract; no stack traces or secrets in responses.

## Frontend
**No sidebar in any screen, route, demo, state or viewport.** Use top header, horizontal navigation, tabs, breadcrumbs and contextual panels. On mobile use a menu sheet or bottom navigation, never a persistent side rail. Use locale resources, accessible semantics, visible focus and reduced-motion support.

## Deployment
GitHub Pages serves static assets only; it cannot run the API, database, workers or private storage. Production needs separately hosted app services, PostgreSQL, private storage, secret management, backups and monitoring.

## Architecture decisions
| ID | Decision | Status |
|---|---|---|
| ADR-001 | Modular monolith first | Proposed |
| ADR-002 | PostgreSQL production database | Proposed |
| ADR-003 | Server-side tenant enforcement | Mandatory design rule |
| ADR-004 | No sidebar | Accepted |
| ADR-005 | Hindi + English locale resources | Accepted |
| ADR-006 | Free/open-source-first | Accepted |
| ADR-007 | Framework choice after proof-of-concept | Open |
| ADR-008 | Hosting/data region after review | Open |
