# BusinessOS

A premium, bilingual (Hindi + English) business platform with a responsive product landing page, a browser-based workspace prototype and an initial Node.js/PostgreSQL API foundation.

## Live frontend

- Product landing page: https://gkbusiness.github.io/Me94/
- Workspace demo: https://gkbusiness.github.io/Me94/app.html

GitHub Pages serves static files only. It does not host the API or database.

## Frontend release

- Premium responsive product landing page with top navigation and no sidebar.
- English/Hindi language switch and mobile navigation.
- Separate interactive workspace demo with overview, customer directory, tasks and module catalogue.
- Browser-local customer and task sample records.
- Installable PWA manifest, app icon and versioned offline app shell.
- Responsive motion design with reduced-motion support.

## Backend foundation (development only)

The repository includes an initial Express 5 API and PostgreSQL schema:

- Argon2id password hashing and PostgreSQL-backed server sessions.
- Registration creates a user, organization and owner membership transactionally.
- Login, logout, authenticated profile and organization-member read endpoints.
- Zod input validation, Helmet, configured CORS, mutation Origin checks and authentication rate limiting.
- Initial audit event and local Docker Compose database.

### Run locally

Requires Node.js 20+ and Docker Compose.

1. Copy `.env.example` to `.env`.
2. Set unique strong `POSTGRES_PASSWORD` and `SESSION_SECRET` values (at least 32 characters for the session secret).
3. Start PostgreSQL: `docker compose up -d db`.
4. Install packages: `npm install`.
5. Apply all ordered database migrations: `npm run migrate`.
6. Start the API: `npm run api`.

The API listens on port 4000 by default. Configure `APP_ORIGIN` to the exact browser origin.

### Initial API routes

- `GET /health`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/me`
- `GET /api/v1/organizations/:organizationId/members`\n- `GET|POST /api/v1/organizations/:organizationId/customers` and `PATCH|DELETE .../customers/:id`\n- `GET|POST /api/v1/organizations/:organizationId/projects` and `PATCH .../projects/:id`\n- `GET|POST /api/v1/organizations/:organizationId/tasks` and `PATCH|DELETE .../tasks/:id`
- `GET|POST|PATCH /api/v1/organizations/:organizationId/products` and `POST .../products/:id/stock-adjustments`
- `GET|POST|PATCH /api/v1/organizations/:organizationId/expenses`
- `GET|POST|PATCH /api/v1/organizations/:organizationId/invoices` and `POST .../invoices/:id/payments`
- `GET|POST|PATCH /api/v1/organizations/:organizationId/employees`
- `GET|POST|PATCH /api/v1/organizations/:organizationId/tickets`
- `GET|POST|PATCH /api/v1/organizations/:organizationId/campaigns`
- `GET /api/v1/organizations/:organizationId/reports/summary`

Registration accepts `name`, `email`, `password` (minimum 12 characters) and `organizationName`. Browser requests use cookie sessions and must include credentials.

## Production limitations

**This is not a production SaaS release.** The API is not deployed or connected to the public GitHub Pages frontend. Operations APIs are development-only and require local database migrations. The workspace continues to store demo records in browser-local storage. The CRM, project, task, finance, inventory, HR, support, marketing and summary endpoints are development API routes only; they are not yet connected to the public frontend or hosted backend.

Before production business data is allowed, the platform still needs email verification, password reset, MFA, invitations, complete default-deny RBAC, PostgreSQL row-level security, comprehensive cross-tenant tests, shared rate limiting, backup/restore drills, TLS, managed secrets, monitoring, deployment hardening and an independent security review. The current authentication rate limiter is in-memory and suitable only for a single-process development instance. Production cross-site cookie deployment also requires deliberate `SameSite=None; Secure` and trusted-origin configuration.

## Product principles

- Hindi + English.
- Responsive, accessible, light-first UI.
- No sidebar; use top navigation, tabs and contextual panels.
- Secure-by-design architecture before production customer data.
