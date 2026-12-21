# BusinessOS — Target Architecture

**Status:** proposed architecture; implementation has not started.

## 1. Architecture direction

Start as a **modular monolith** with clear domain boundaries. Avoid microservices until measured scale, team ownership or deployment constraints justify splitting a module. This minimizes operational cost and makes tenant security easier to reason about during early development.

## 2. Logical system

```text
Web / PWA clients
  ├── Public website and onboarding
  ├── Owner / Admin workspace
  ├── Staff workspace
  └── Customer portal
          │ HTTPS
          ▼
Application API (modular monolith)
  ├── Identity, sessions, organizations
  ├── Authorization and tenant context
  ├── CRM and customer records
  ├── Projects, tasks and collaboration
  ├── Orders, invoices and expenses
  ├── Inventory and operations
  ├── Website, content and publishing
  ├── Support, learning and communications
  ├── Analytics and reporting
  ├── AI gateway and tools
  └── Workflow / job orchestration
          │
          ├── PostgreSQL (system of record)
          ├── Object storage (private files)
          ├── Queue / worker (asynchronous work)
          └── External providers via adapters
```

## 3. Suggested stack (decision pending proof-of-concept)

| Layer | Preferred starting point | Notes |
|---|---|---|
| Frontend | TypeScript + accessible web components or React | Choose after a small maintainability and hosting proof-of-concept. |
| API | FastAPI or Node.js/TypeScript | Select one; do not run two competing backends without a concrete need. |
| Database | PostgreSQL | Migrations, constraints and tenant-aware access. |
| Local prototype | SQLite | Development only; not a substitute for production tenant controls. |
| Cache / jobs | Redis-compatible queue or managed queue | Add only when asynchronous workloads need it. |
| File storage | S3-compatible object storage | Private by default; signed, short-lived access. |
| Tests | Unit, integration, API, browser E2E | Cross-tenant authorization tests are mandatory. |
| CI | GitHub Actions | Lint, typecheck, tests, dependency and secret checks. |
| AI | Provider-neutral gateway; local Ollama where practical | No model receives data without permission and policy checks. |

The stack is not locked until a working proof-of-concept is evaluated for cost, maintainability, performance, hosting compatibility and the owner's Windows/Android workflow.

## 4. Domain boundaries

Each module owns its business rules and data access. Modules communicate through typed internal services/events, not direct cross-module table manipulation.

- **Identity:** users, credentials, sessions, MFA and recovery.
- **Organizations:** tenants, memberships, invitations and lifecycle.
- **Authorization:** roles, permissions, scopes and policy evaluation.
- **CRM:** leads, contacts, accounts, activities and pipeline.
- **Work management:** projects, tasks, comments and attachments.
- **Finance operations:** quotes, orders, invoices, expenses and payment status. Regulated accounting/tax behavior requires jurisdiction-specific review.
- **Commerce and inventory:** catalog, stock, fulfillment and returns.
- **Content and website:** pages, assets, domains, publishing and revisions.
- **Communication:** notifications, templates, preferences and delivery records.
- **AI and automation:** approved tools, workflow definitions, runs, approvals and audit events.
- **Platform operations:** audit, backups, observability, feature flags and support access.

## 5. Multi-tenancy

Every tenant-owned record must carry an organization/tenant identifier. Tenant context is derived from a validated authenticated membership, never trusted from a client-supplied header or body field alone.

Controls:
1. Enforce organization membership and permission on every API request.
2. Scope all tenant queries and writes by tenant context.
3. Use database constraints and, where appropriate, PostgreSQL row-level security as defense in depth.
4. Prevent cross-tenant object-storage access.
5. Include cross-tenant negative tests for every new module.
6. Make platform support access explicit, time-bound, justified and audited.

## 6. API conventions

- Version public APIs (for example, `/api/v1`).
- Validate input at the boundary; use stable error codes.
- Apply pagination, filtering limits, request size limits and rate limits.
- Use idempotency keys for retryable financial or external side-effect operations.
- Never expose internal stack traces or secrets.
- Document contracts with OpenAPI or an equivalent generated specification.

## 7. Frontend experience rules

- No sidebar in any viewport, route, demo, empty state or admin screen.
- Use a top-level header, compact horizontal navigation, tabs, breadcrumbs and contextual content panels.
- On narrow screens, use a menu sheet or bottom navigation; never convert it into a persistent side rail.
- Light-first tokens, clear typography, generous spacing and restrained motion.
- Hindi/English strings must come from locale resources; avoid hard-coded text in components.
- Respect keyboard navigation, visible focus, screen readers and reduced-motion preferences.

## 8. Deployment topology

GitHub Pages can host static public assets only. It cannot host the API, database, background workers or private file storage. Production requires separately hosted application services, managed or self-hosted PostgreSQL, private object storage, secrets management, backups and monitoring. Provider selection remains open until cost and data-location requirements are known.

## 9. Architecture decision records

| ID | Decision | Status |
|---|---|---|
| ADR-001 | Start with a modular monolith | Proposed |
| ADR-002 | PostgreSQL as production system of record | Proposed |
| ADR-003 | Tenant context enforced server-side | Mandatory design rule |
| ADR-004 | No sidebar anywhere | Accepted product constraint |
| ADR-005 | Hindi + English through locale resources | Accepted product constraint |
| ADR-006 | Free/open-source-first dependency policy | Accepted product constraint |
| ADR-007 | Choose frontend/API stack after proof-of-concept | Open |
| ADR-008 | Select hosting and data region after requirements review | Open |
