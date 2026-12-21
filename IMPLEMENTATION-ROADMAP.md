# BusinessOS — Implementation Roadmap

The roadmap is dependency-driven. Do not skip security foundations to build feature screens that cannot safely persist data.

## Phase 0 — Repository and product foundation
**Deliverables:** repository baseline, product blueprint, architecture, requirements register, security baseline, feature status and contribution workflow.  
**Exit:** documents agree; owner reviews scope and unresolved decisions.

## Phase 1 — Technical proof-of-concept
- Compare one frontend approach and one API approach.
- Prove local Windows development and Android browser responsiveness.
- Demonstrate Hindi/English locale switching, no-sidebar navigation and accessible form/table patterns.
- Prove database migrations, API contract, CI and test setup.
**Exit:** stack and hosting decision recorded in ADR; repeatable setup documented.

## Phase 2 — Secure platform core
- PostgreSQL schema and migrations.
- Identity, secure sessions, password recovery and MFA path.
- Organizations, invitations and memberships.
- Server-side RBAC and tenant context.
- Audit events, rate limiting, secrets handling and backup/restore.
**Exit:** cross-tenant negative tests, auth tests, restore drill and security review pass.

## Phase 3 — First useful business workspace
- Owner/admin and staff workspace.
- Customers, leads, contacts and activity timeline.
- Projects, tasks, assignments and comments.
- File uploads with tenant isolation.
- Search, notifications and export.
**Exit:** core workflows pass browser E2E in Hindi and English on mobile and desktop.

## Phase 4 — Commercial operations
- Products/services, quotes, orders and invoices.
- Expenses and payment-provider integration through hosted checkout.
- Plan entitlements, subscription lifecycle and webhook verification.
- Inventory and fulfillment.
**Exit:** idempotent financial operations and reconciliation tests; tax/legal review completed.

## Phase 5 — Customer, content and growth
- Customer portal and support.
- Website/content studio, form capture and publishing.
- Campaigns, communications and analytics.
- Knowledge base and academy.
**Exit:** permission, privacy, publishing rollback and analytics validation.

## Phase 6 — AI and workflow automation
- Provider-neutral AI gateway and local-model option where viable.
- Retrieval scoped to user/tenant permissions.
- Tool allowlists, approvals and audit trails.
- Durable workflow execution, retries, idempotency and monitoring.
**Exit:** no unapproved consequential action; prompt/data boundary and abuse tests pass.

## Phase 7 — Enterprise readiness
- Multiple entities/branches, advanced policy controls.
- SSO/SCIM where justified, retention and export controls.
- Observability, incident response, disaster recovery and capacity testing.
- Accessibility and independent security assessment.
**Exit:** documented operational readiness and owner release approval.

## Delivery rules

- Work in small branches and reviewable commits.
- Each phase has an explicit acceptance checklist.
- Keep a working release at every milestone; do not replace the entire app in one risky change.
- No production launch while P0 requirements are open.
