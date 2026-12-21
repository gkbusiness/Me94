# BusinessOS — Target Architecture

**Status:** modular monolith direction accepted; first API and PostgreSQL foundation implemented locally.

## Logical design

Web / PWA → Node.js / Express API (/api/v1) → PostgreSQL. Identity, organizations, tenant membership and audit are the first API domains. CRM, projects, finance, inventory, content, AI, private object storage and workers remain future domains.

## Current technology decisions

| Layer | Decision | Status |
|---|---|---|
| Frontend | Existing static bilingual web/PWA | Prototype |
| API | Node.js 20+ and Express 5 | Initial foundation implemented |
| Database | PostgreSQL 16+ | Initial schema implemented |
| Password hashing | Argon2id | Implemented |
| Sessions | PostgreSQL-backed server sessions | Implemented |
| Validation | Zod | Initial auth inputs |
| API security | Helmet, CORS/origin checks, rate limiting | Initial controls |
| Jobs/files | Add when required | Planned |
| CI | GitHub Actions | Active |

## Tenant isolation

Tenant context comes from a verified authenticated membership, never from an untrusted client tenant ID alone. The initial members endpoint verifies membership before querying organization-scoped rows. This is a starting control, not a complete tenant-isolation guarantee. Every future query, write, export, file, cache key, notification and queued job must be scoped. Add PostgreSQL row-level security and cross-tenant denial tests before production.

## Frontend

No sidebar in any screen, route, demo, state or viewport. Use top header, horizontal navigation, tabs, breadcrumbs and contextual panels.

## Deployment

GitHub Pages serves static assets only. It cannot run the API, database, workers or private storage. The API is currently a local/development foundation and is not connected to the public frontend. Production needs separately hosted API services, PostgreSQL, private storage, secret management, TLS, backups and monitoring.

## Architecture decisions

| ID | Decision | Status |
|---|---|---|
| ADR-001 | Modular monolith first | Accepted |
| ADR-002 | PostgreSQL production database | Accepted |
| ADR-003 | Server-side tenant enforcement | Mandatory |
| ADR-004 | No sidebar | Accepted |
| ADR-005 | Hindi + English | Accepted |
| ADR-006 | Free/open-source-first | Accepted |
| ADR-007 | Node.js/Express API | Selected for initial foundation |
| ADR-008 | Production hosting/data region | Open |
