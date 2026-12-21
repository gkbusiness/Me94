# BusinessOS — Implementation Roadmap

Dependency-driven delivery; do not skip security foundations.

## Phase 0 — Repository and product foundation
Repository baseline, blueprint, architecture, requirements, security baseline, feature status and contribution workflow. Exit: documents align and owner reviews scope/open decisions.

## Phase 1 — Technical proof-of-concept
Compare frontend/API approaches; prove local Windows development and Android responsiveness; demonstrate Hindi/English switching, no-sidebar navigation, accessible forms/tables, migrations, API contract, CI and tests. Exit: stack/hosting decision recorded in ADR.

## Phase 2 — Secure platform core
PostgreSQL migrations; identity, sessions, recovery and MFA path; organizations/memberships; server-side RBAC and tenant context; audit, rate limits, secrets and backup/restore. Exit: auth and cross-tenant tests plus restore drill pass.

## Phase 3 — First useful workspace
Owner/admin and staff workspaces; customers/leads/contacts; projects/tasks/comments; tenant-isolated files; search, notifications and export. Exit: bilingual mobile/desktop E2E passes.

## Phase 4 — Commercial operations
Products/services, quotes, orders, invoices, expenses, hosted checkout, plan entitlements, verified webhooks, inventory and fulfillment. Exit: idempotency/reconciliation tests and tax/legal review.

## Phase 5 — Customer, content and growth
Customer portal/support, website/content studio, forms/publishing, campaigns, communications, analytics, knowledge base and academy. Exit: permission/privacy/publishing rollback checks pass.

## Phase 6 — AI and automation
Provider-neutral gateway, permission-scoped retrieval, tool allowlists, approvals, durable workflows, retries and monitoring. Exit: no unapproved consequential action; abuse and data-boundary tests pass.

## Phase 7 — Enterprise readiness
Multiple entities, advanced policies, SSO/SCIM where justified, retention/export, observability, incident response, disaster recovery, capacity and independent security assessment. Exit: operational readiness and owner release approval.

Work in small branches and reviewable commits. Keep a working release at each milestone. No production launch while P0 requirements remain open.


## Current execution checkpoint — 2026-12-21
Phase 0 documentation baseline is committed. Phase 1 has a responsive, light-first bilingual browser prototype and CI. Development-only API foundations now cover auth, organization membership, CRM customers, projects, tasks, invoices, invoice payments, expenses, inventory products and stock adjustments, employees, support tickets, marketing campaigns and a business summary endpoint. These APIs require a separately hosted backend and configured PostgreSQL database; the public frontend is not yet integrated. This is a local prototype only: authentication, server persistence, tenant isolation and production hosting remain unimplemented. Automated checks have been authored but are not yet reported as passing until a workflow run confirms them.
