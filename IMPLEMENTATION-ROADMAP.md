# BusinessOS — Implementation Roadmap

Dependency-driven delivery; do not skip security foundations.

## Phase 0 — Repository and product foundation
Initial baseline committed.

## Phase 1 — Technical proof-of-concept
Responsive bilingual no-sidebar web prototype, PWA and CI delivered. API stack selected as Node.js/Express with PostgreSQL.

## Phase 2 — Secure platform core
- [x] Initial PostgreSQL schema for users, organizations, memberships, audit events and sessions.
- [x] Argon2id password hashing and server-side PostgreSQL sessions.
- [x] Register/login/logout and authenticated identity endpoints.
- [x] Organization membership check on initial members endpoint.
- [x] Initial auth validation, security headers, CORS/origin checks and rate limiting.
- [ ] Email verification, password reset and MFA.
- [ ] Invitations and complete role/permission management.
- [ ] PostgreSQL row-level security and comprehensive cross-tenant denial tests.
- [ ] Shared rate limiting, complete audit coverage, backup/restore drill.
- [ ] API deployment, TLS, secret management and monitoring.

Exit: auth, authorization and cross-tenant tests plus restore drill pass; production hosting is verified.

## Phase 3 — First useful workspace
Owner/admin and staff workspaces; customers/leads/contacts; projects/tasks/comments; tenant-isolated files; search, notifications and export. Connect frontend to authenticated API only after the secure core passes.

## Phase 4 — Commercial operations
Products/services, quotes, orders, invoices, expenses, checkout, plan entitlements, webhooks, inventory and fulfillment.

## Phase 5 — Customer, content and growth
Customer portal/support, website/content studio, forms/publishing, campaigns, communications, analytics, knowledge base and academy.

## Phase 6 — AI and automation
Provider-neutral gateway, permission-scoped retrieval, tool allowlists, approvals, durable workflows, retries and monitoring.

## Phase 7 — Enterprise readiness
Multiple entities, advanced policies, SSO/SCIM where justified, retention/export, observability, incident response, disaster recovery, capacity and independent security assessment.

## Execution checkpoint — 2026-12-21
The public GitHub Pages site remains a static prototype. The first backend foundation has been added on a separate branch: PostgreSQL schema, session-based authentication, organization creation/membership and local Docker Compose setup. It is not deployed or connected to the public frontend. Do not treat it as production-ready SaaS.
