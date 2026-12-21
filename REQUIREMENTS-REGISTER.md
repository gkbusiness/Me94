# BusinessOS — Requirements Register

**Status key:** PLANNED = not implemented; IN-PROGRESS = active work with evidence; VERIFIED = implementation and tests reviewed; BLOCKED = dependency or decision missing.

| ID | Area | Requirement / acceptance condition | Priority | Status |
|---|---|---|---|---|
| BOS-001 | Product | Hindi and English available across all product surfaces | P0 | PLANNED |
| BOS-002 | UX | No sidebar in any screen, state, demo or viewport | P0 | PLANNED |
| BOS-003 | UX | Light-first responsive design with optional dark mode | P0 | PLANNED |
| BOS-004 | UX | Keyboard access, visible focus, semantic controls and reduced motion | P0 | PLANNED |
| BOS-005 | Platform | Modular monolith with documented domain boundaries | P0 | PLANNED |
| BOS-006 | Identity | Secure registration, login, logout and recovery | P0 | PLANNED |
| BOS-007 | Identity | Secure sessions, rotation, expiry and revocation | P0 | PLANNED |
| BOS-008 | Identity | MFA and recovery controls | P1 | PLANNED |
| BOS-009 | Tenancy | Organizations, branches, memberships and invitations | P0 | PLANNED |
| BOS-010 | Security | Server-side role and permission enforcement | P0 | PLANNED |
| BOS-011 | Tenancy | Tenant isolation on every read, write, file and job | P0 | PLANNED |
| BOS-012 | Data | Versioned migrations, constraints and rollback process | P0 | PLANNED |
| BOS-013 | API | Versioned API, validation, pagination and stable errors | P0 | PLANNED |
| BOS-014 | Audit | Append-only security and business audit events | P0 | PLANNED |
| BOS-015 | Operations | Encrypted backup and tested restore procedure | P0 | PLANNED |
| BOS-016 | Files | Private file storage with tenant-scoped access | P1 | PLANNED |
| BOS-017 | CRM | Leads, contacts, accounts, activities and pipeline | P1 | PLANNED |
| BOS-018 | Work | Projects, milestones, tasks, assignments and comments | P1 | PLANNED |
| BOS-019 | Finance | Quotes, orders, invoices and expenses | P1 | PLANNED |
| BOS-020 | Commerce | Products, inventory, vendors and fulfillment | P2 | PLANNED |
| BOS-021 | Customer | Customer portal and support requests | P1 | PLANNED |
| BOS-022 | Content | Website pages, forms, assets and publishing | P2 | PLANNED |
| BOS-023 | Growth | Campaigns, lead capture and analytics | P2 | PLANNED |
| BOS-024 | People | Staff lifecycle, knowledge base and academy | P2 | PLANNED |
| BOS-025 | AI | Provider-neutral gateway with policy and usage controls | P2 | PLANNED |
| BOS-026 | Backend | Central application API and service layer | P0 | PLANNED |
| BOS-027 | Database | Production PostgreSQL schema and migrations | P0 | PLANNED |
| BOS-028 | Identity | Session lifecycle and credential protection | P0 | PLANNED |
| BOS-029 | Authorization | Role, permission and scope engine | P0 | PLANNED |
| BOS-030 | Tenancy | Automated cross-tenant isolation tests | P0 | PLANNED |
| BOS-031 | API | OpenAPI contract and API integration tests | P1 | PLANNED |
| BOS-032 | Audit | Searchable audit events with actor, tenant and timestamp | P1 | PLANNED |
| BOS-033 | Localization | Locale resources, formatting and translation completeness checks | P0 | PLANNED |
| BOS-034 | Design | Shared design tokens and accessible component library | P0 | PLANNED |
| BOS-035 | Workspace | Owner/admin workspace using top navigation and tabs | P1 | PLANNED |
| BOS-036 | Workspace | Customer workspace with scoped customer data | P1 | PLANNED |
| BOS-037 | Workspace | Staff workspace with permission-limited tasks | P1 | PLANNED |
| BOS-038 | CRM/Work | CRM and project/task workflows with audit history | P1 | PLANNED |
| BOS-039 | Billing | Plan entitlements and provider-backed billing lifecycle | P2 | PLANNED |
| BOS-040 | Resilience | Backup, restore and recovery drills | P1 | PLANNED |
| BOS-041 | AI | Tool permissions, approval gates and usage telemetry | P2 | PLANNED |
| BOS-042 | Automation | Durable workflow runs, retries, idempotency and approvals | P2 | PLANNED |
| BOS-043 | Publishing | Safe website publishing, revisions and rollback | P2 | PLANNED |
| BOS-044 | Quality | CI checks, browser tests and security regression suite | P0 | PLANNED |

## Acceptance rules

- P0 requirements block a production launch.
- A status change to VERIFIED must link to code and test evidence in the feature status or pull request.
- UI-only hiding is never sufficient for authorization or plan limits.
- Every tenant-scoped endpoint must have a positive access test and a cross-tenant denial test.
- Any requirement change must include owner rationale and affected IDs.
