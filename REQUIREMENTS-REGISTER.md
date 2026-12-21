# BusinessOS — Requirements Register

Status: PLANNED (not implemented), IN-PROGRESS (active evidence), VERIFIED (code and tests reviewed), BLOCKED (dependency/decision missing).

| ID | Requirement / acceptance condition | Priority | Status |
|---|---|---|---|
| BOS-001 | Hindi and English across product surfaces | P0 | PLANNED |
| BOS-002 | No sidebar in any screen/state/demo/viewport | P0 | PLANNED |
| BOS-003 | Light-first responsive UI; optional dark mode | P0 | PLANNED |
| BOS-004 | Keyboard, focus, semantics and reduced motion | P0 | PLANNED |
| BOS-005 | Modular monolith with domain boundaries | P0 | PLANNED |
| BOS-006 | Secure registration, login, logout and recovery | P0 | IN-PROGRESS |
| BOS-007 | Session rotation, expiry and revocation | P0 | PLANNED |
| BOS-008 | MFA and recovery controls | P1 | PLANNED |
| BOS-009 | Organizations, branches, memberships, invitations | P0 | IN-PROGRESS |
| BOS-010 | Server-side role and permission enforcement | P0 | IN-PROGRESS |
| BOS-011 | Tenant isolation across data, files and jobs | P0 | PLANNED |
| BOS-012 | Versioned migrations, constraints and rollback | P0 | PLANNED |
| BOS-013 | Versioned API, validation, pagination, stable errors | P0 | PLANNED |
| BOS-014 | Auditable security and business events | P0 | PLANNED |
| BOS-015 | Encrypted backup and tested restore | P0 | PLANNED |
| BOS-016 | Private file storage and tenant-scoped access | P1 | PLANNED |
| BOS-017 | CRM: leads, contacts, accounts, activities, pipeline | P1 | PLANNED |
| BOS-018 | Projects, milestones, tasks, assignments, comments | P1 | PLANNED |
| BOS-019 | Quotes, orders, invoices and expenses | P1 | PLANNED |
| BOS-020 | Products, inventory, vendors and fulfillment | P2 | PLANNED |
| BOS-021 | Customer portal and support requests | P1 | IN-PROGRESS |
| BOS-022 | Website pages, forms, assets and publishing | P2 | PLANNED |
| BOS-023 | Campaigns, lead capture and analytics | P2 | PLANNED |
| BOS-024 | Staff lifecycle, knowledge base and academy | P2 | PLANNED |
| BOS-025 | Provider-neutral AI gateway with policy/usage controls | P2 | PLANNED |
| BOS-026 | Central application API and service layer | P0 | PLANNED |
| BOS-027 | PostgreSQL schema and migrations | P0 | PLANNED |
| BOS-028 | Session lifecycle and credential protection | P0 | PLANNED |
| BOS-029 | Role, permission and scope engine | P0 | PLANNED |
| BOS-030 | Automated cross-tenant isolation tests | P0 | PLANNED |
| BOS-031 | OpenAPI contract and API integration tests | P1 | PLANNED |
| BOS-032 | Audit events with actor, tenant and timestamp | P1 | PLANNED |
| BOS-033 | Locale resources and translation completeness checks | P0 | PLANNED |
| BOS-034 | Shared design tokens and accessible components | P0 | PLANNED |
| BOS-035 | Owner/admin workspace with top navigation and tabs | P1 | IN-PROGRESS |
| BOS-036 | Customer workspace with scoped data | P1 | IN-PROGRESS |
| BOS-037 | Staff workspace with permission-limited tasks | P1 | PLANNED |
| BOS-038 | CRM/project workflows with audit history | P1 | PLANNED |
| BOS-039 | Plan entitlements and provider-backed billing | P2 | PLANNED |
| BOS-040 | Backup, restore and recovery drills | P1 | PLANNED |
| BOS-041 | AI tool permissions, approvals and telemetry | P2 | PLANNED |
| BOS-042 | Durable workflows, retries and idempotency | P2 | PLANNED |
| BOS-043 | Safe website publishing, revisions and rollback | P2 | PLANNED |
| BOS-044 | CI, browser tests and security regression suite | P0 | PLANNED |

P0 items block production. VERIFIED requires code and test evidence. UI-only hiding never enforces permissions or plan limits. Every tenant-scoped endpoint needs positive and cross-tenant-denial tests.


## Role portal implementation note

- Separate Owner, Admin and Customer sign-in entry pages are present.
- Owner registration uses the existing server registration flow and creates an owner membership; Owner sign-in verifies that membership server-side.
- Admin sign-in verifies the server-side `PLATFORM_OPERATOR_EMAILS` allowlist. Admin provisioning is not public.
- Customer sign-in is intentionally unavailable until customer identity, invitation and project-to-customer mapping are implemented. Do not present the customer portal as functional.
- The Admin Control Center UI and customer workspace UI are not yet implemented. Portal selection alone never grants permissions.
