# BusinessOS

A bilingual (Hindi + English), mobile-first business operations workspace. The public GitHub Pages site remains a static browser prototype; the repository now also contains the first separately runnable API and PostgreSQL platform foundation.

## Live frontend

https://gkbusiness.github.io/Me94/

GitHub Pages serves static assets only. It does not host the API or database.

## Backend foundation

- Node.js 20+ and Express 5 API.
- Argon2id password hashing and PostgreSQL-backed server sessions.
- Registration creates a user, organization and owner membership in one transaction.
- Login, logout, authenticated profile and organization membership endpoints.
- Membership check before returning organization members.
- Parameterized SQL, Zod validation, Helmet, configured CORS/origin checks and auth rate limit.
- Initial audit event, PostgreSQL migration and local Docker Compose database.

### Run locally

1. Install Node.js 20+ and Docker Compose.
2. Copy .env.example to .env and set unique strong POSTGRES_PASSWORD and SESSION_SECRET values. SESSION_SECRET must be at least 32 characters.
3. Start database: docker compose up -d db
4. Install dependencies: npm install
5. Apply schema: npm run migrate
6. Start API: npm run api

The API listens on port 4000 by default. Set APP_ORIGIN to the exact frontend origin. Never commit .env.

### Initial API endpoints

- GET /health
- POST /api/v1/auth/register
- POST /api/v1/auth/login
- POST /api/v1/auth/logout
- GET /api/v1/me
- GET /api/v1/organizations/:organizationId/members

Registration fields: name, email, password (minimum 12 characters), organizationName. Browser requests must include credentials for cookie sessions.

## Production limitations

This is an initial platform foundation, not a production SaaS release. The API has not been deployed or connected to the live Pages frontend. Password reset, email verification, MFA, invitation flows, complete RBAC, PostgreSQL row-level security, distributed rate limiting, backups/restore drills, observability and independent security review remain outstanding. The current in-memory auth rate limiter is single-process development only. Configure TLS, managed PostgreSQL, secret storage and a shared rate-limit store before production.

The frontend customer/task data remains browser-local and is not synchronized with this API.

## Product principles

- Hindi + English.
- Mobile-first, accessible, responsive UI; optional dark mode.
- No sidebar anywhere — use top navigation, tabs, breadcrumbs and contextual panels.
- Free/open-source-first dependencies.
- Security, privacy, tenant isolation, auditability and backups before production data.
- Preserve working code and data; make incremental, reversible changes.

## Project documents

- Architecture: ARCHITECTURE.md
- Blueprint: MASTER-BLUEPRINT.md
- Requirements: REQUIREMENTS-REGISTER.md
- Feature status: FEATURE-STATUS.md
- Roadmap: IMPLEMENTATION-ROADMAP.md
- Security: SECURITY-AND-PRIVACY.md
