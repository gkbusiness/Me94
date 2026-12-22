# BusinessOS

A premium, bilingual (Hindi + English) business platform with a responsive product landing page, a browser-based workspace prototype and an initial Node.js/PostgreSQL API foundation.

## Live frontend

- Product landing page: https://gkbusiness.github.io/Me94/
- Experience Center: https://gkbusiness.github.io/Me94/experience-center.html\n- Interactive Experience Lab: https://gkbusiness.github.io/Me94/experience-lab.html
- Customer website requests and order tracking: https://gkbusiness.github.io/Me94/website-orders.html
- Workspace demo: https://gkbusiness.github.io/Me94/app.html

GitHub Pages serves static files only. It does not host the API or database.

## Frontend release

- Premium responsive product landing page with top navigation and no sidebar.
- English/Hindi language switch and mobile navigation.
- Integrated business workspace with overview, customers, projects, tasks, finance, inventory, team, support, marketing and reports, all reached through the existing horizontal navigation.
- Project creation and status updates, using the existing organization-scoped Projects API when an authenticated API is configured; browser-local demo mode remains clearly separate.
- Browser-local customer and task sample records when no hosted API is configured.
- Separate Owner, Global Admin, Customer and Staff sign-in portals. Public signup is customer-only; Owner/Admin accounts use controlled provisioning; Staff access is invitation-only; customer data requires verified email and an explicit CRM customer link.
- Installable PWA manifest, app icon and versioned offline app shell.
- Responsive motion design with reduced-motion support.

## Backend foundation (development only)

The repository includes an initial Express 5 API and PostgreSQL schema:

- Argon2id password hashing and PostgreSQL-backed server sessions.
- Customer-only registration with email verification; signup creates no organization or privileged membership.
- Controlled Owner/Global Admin provisioning; invitation-only Staff activation with permission-scoped tasks.
- Login, logout, password reset with session revocation, and PostgreSQL-backed shared authentication throttling.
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
- `POST /api/v1/auth/customer-register`, `POST /api/v1/auth/verify-email`
- `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`
- `POST /api/v1/auth/portal-login`, `POST /api/v1/auth/staff-activate`, `POST /api/v1/auth/logout`
- Legacy `POST /api/v1/auth/register` is disabled and rejects public Owner registration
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
- `GET /api/v1/organizations/:organizationId/reports/summary`\n- `POST|GET /api/v1/organizations/:organizationId/website-orders` and `GET .../website-orders/:id`\n- `GET|PATCH /api/v1/platform/website-orders` and `PATCH .../website-orders/:id` (platform-operator allowlist)\n- `POST .../website-orders/:id/checkout` and `POST .../website-orders/:id/verify-payment` (Razorpay adapter)\n- `POST /api/v1/payments/razorpay/webhook` (raw-body signature verification)

Customer registration accepts `name`, `email` and `password` (minimum 12 characters). It creates no organization and no role membership. Browser requests use cookie sessions and must include credentials.

## Production limitations

**This is not a production SaaS release.** The API is not deployed. The workspace now includes an account connection UI, but it only becomes usable after a separately hosted API is configured. Customer, task and project screens support browser-local demo mode; authenticated customer/task/project records can be loaded and changed through the corresponding API routes when a hosted API is configured. Operations APIs are development-only and require database migrations. The workspace continues to store demo records in browser-local storage. The finance, inventory, team, support, marketing and reporting screens now connect to the organization-scoped API routes when a backend is configured. GitHub Pages remains a static frontend and cannot host the API/database; without a hosted backend, these modules operate in browser-local demo mode.

Authentication code now includes email verification, password reset, customer linking, staff invitations and shared PostgreSQL auth throttling. Production use is still blocked on live API/database/email configuration, browser integration tests, cross-tenant denial tests, backup/restore drills, TLS, managed secrets, monitoring, deployment hardening and independent security review. PostgreSQL RLS is not yet enabled. Production cross-site cookie deployment requires deliberate `SameSite=None; Secure` and trusted-origin configuration; a same-origin HTTPS deployment is preferred.

## Product principles

- Hindi + English.
- Responsive, accessible, light-first UI.
- No sidebar; use top navigation, tabs and contextual panels.
- Secure-by-design architecture before production customer data.


### Connecting a hosted API to the frontend

The workspace account dialog accepts the public HTTPS base URL of a deployed BusinessOS API. The API must set `APP_ORIGIN=https://gkbusiness.github.io` (or the exact custom-domain origin), enable credentialed CORS, and use secure cross-site session cookies when frontend and API are on different sites (`COOKIE_SAME_SITE=none` with `Secure` in production). Do not put database credentials or session secrets in frontend files. This connection currently covers account/session and organization discovery only; customer/task CRUD and the other modules still need frontend data adapters and end-to-end verification.


## Railway full-stack deployment

BusinessOS can run as one Railway web service plus a Railway PostgreSQL service. The Node service serves the landing page, workspace assets and API from the same origin so secure session cookies remain first-party.

1. Connect this GitHub repository to Railway and create a PostgreSQL service in the same project.
2. Deploy the repository as a Node service using the checked-in `railway.json` configuration.
3. Add these variables to the Node service:
   - `NODE_ENV=production`
   - `DATABASE_URL=${{Postgres.DATABASE_URL}}` (use the actual PostgreSQL service name if it differs)
   - `SESSION_SECRET` = a newly generated random secret of at least 32 characters
   - `APP_ORIGIN` = the exact public HTTPS origin assigned to the Node service, with no trailing slash
   - `TRUST_PROXY=true`
   - `COOKIE_SAME_SITE=lax`
   - `DATABASE_SSL=false` when using Railway's private-network Postgres URL; follow the database provider's SSL instructions if using a public URL
4. Generate a Railway domain for the Node service. Set `APP_ORIGIN` to that exact domain and redeploy.
5. Open the Railway domain. The account dialog uses the current site origin as the API URL by default. Create the first owner account and workspace.
6. Verify `/health` returns `{"status":"ok"}` and test registration, sign-in, sign-out and a customer/task create flow.

Migrations run automatically before the server starts. Keep database credentials and `SESSION_SECRET` in Railway Variables only; never commit them. Configure backups and a paid persistent database before storing business-critical data. The GitHub Pages demo remains available separately.

This deployment configuration does not provision a Railway account, create paid resources, or deploy without an authenticated Railway connection and your approval of provider-side resources.

## Product requirements inventory

The 561-entry registry and implementation tracker are retained as internal planning references. They are not presented as a separate customer-facing page directory or as 561 completed features. Product capabilities are surfaced through the integrated workspace and must be implemented and verified module by module.


## Experience Center

The Experience Center is a customer-facing website-demo showroom. It currently contains 43 starter industry categories with search, category filters, and 12,900 calculated selectable directions (43 categories × 6 visual styles × 5 layouts × 10 page architectures), plus customer-side preview editing, feature explanations, category About/FAQ content, illustrative pricing and image-placement examples. The 12,900 figure describes a selection matrix, not independently built production websites. Selected configurations can be sent to the authenticated website request portal when the separate API is deployed. These remain concept previews, not independently completed client websites. The long-term target remains 25,000+ curated combinations; no live count claim is made for that target. See `docs/EXPERIENCE-CENTER.md` for the curation and release contract.


## Customer website requests and order tracking

The Experience Center's “Discuss this design” action saves the selected demo configuration to a same-origin browser draft and opens the customer portal at `website-orders.html`. The portal requires an authenticated API session and an active organization. Requests are stored in PostgreSQL with tenant-scoped access and an event timeline. A customer cannot submit their own quotation amount or mark their payment as successful.

The restricted team queue is available on the same portal to authenticated users whose normalized email appears in the server-side `PLATFORM_OPERATOR_EMAILS` allowlist. Team operators can review requests, set a quotation and update project status. The customer portal reads these changes from the API.

### Payment integration boundary

A server-side Razorpay adapter is included. It creates provider orders only from the quotation stored by the server, verifies the checkout signature, checks that the provider reports the payment as captured, and verifies raw-body webhook signatures while deduplicating provider event IDs. Required server-only variables are `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`. Configure them only in the API host's secret manager. Leave them empty to keep online checkout disabled. A responsible adult/business account holder must own and approve the merchant account, provider agreement and any live financial activity. No provider account or live payment setup is performed by this repository change.

**Deployment boundary:** GitHub Pages hosts the static UI only. The order database, authenticated API, operator allowlist and payment webhook must be deployed on the separate Node/PostgreSQL host before customer requests or payments can work end-to-end. The repository code has not been tested with live merchant credentials; do not accept real customer payments until supervised test-mode, webhook, reconciliation, refund and security checks are completed.


## Industry Experience Center and customer terms
- Experience Center industry directory: 43 starter categories, each with category-specific content and four illustrative external photo placements.
- Selectable direction count: 43 categories × 6 styles × 5 layouts × 10 page architectures = 12,900. This is a selection matrix, not a count of independently built production websites.
- Public landing and Experience Center Support hubs link to current FAQs, website request portal, domain terms and product feedback. A staffed support-ticket inbox or response SLA is not active.
- `terms.html` is a detailed draft template only. It contains placeholders and must be completed by the responsible adult/business owner and reviewed by a qualified Indian legal professional before it is used as a customer contract.
- Domain guidance distinguishes registration from renewal, records the customer as registrant where possible, discloses registrar costs and does not promise expiry grace periods or recovery.

## Website development Experience Center

- 43 industry categories and 12,900 calculated category/style/layout/page-architecture directions (not 12,900 separately built websites).
- Six visual systems, five layout systems, ten page architectures, category-specific imagery and a 50-item add-on capability library.
- Responsive demo editor with feature guides, local customization and sample interactions.
- New Interactive Experience Lab with 26 browser-side planning tools: business discovery, moodboards, homepage structure, sitemap, typography, gallery, cart/booking samples, language/theme/motion/accessibility previews, SEO, lead/chat samples, comparison, feedback, indicative timeline, domain ideas, hosting, maintenance, proposal and saved favorites.
- Customer Decision Journey adds guided progress, goal-based scope suggestions, transparent user-entered cost inputs, local plan saving and text export.\n- Local simulations are not production integrations. AI recommendations are rule-based, domain availability is not checked, performance is not measured, and WhatsApp/chat/payment/booking/lead workflows are not live unless separately connected and verified.
- Experience Center entry: https://gkbusiness.github.io/Me94/experience-center.html


### Experience Center enterprise redesign
The Experience Center now has a BusinessOS-branded enterprise showroom layer with responsive navigation, refined demo cards and preview workspace, progressive motion, scroll progress and reduced-motion controls. Existing category, editor, lab, planner and support functionality is preserved. The UI is an original enterprise-inspired design, not a pixel-identical Salesforce copy. Manual visual QA is still required on real devices.


### Dedicated Experience Lab
The 26 concept tools now have a separate responsive workspace with searchable and category-filtered tool discovery. Each tool includes an individual guide for purpose, inputs, expected output and limitations, while retaining the existing local interactive preview. Open https://gkbusiness.github.io/Me94/experience-lab.html.

## Separate role portals

- Owner: `owner-sign-in.html` → Owner workspace; identities are created only through controlled provisioning.
- Global Admin: `admin-sign-in.html` → Admin Control Center; access requires the backend-only `PLATFORM_OPERATOR_EMAILS` allowlist.
- Customer: `customer-sign-in.html` → customer-only registration and email verification, then an invitation links the identity to one exact CRM customer record.
- Staff: `staff-sign-in.html` → invitation-only activation → Staff Workspace. Initial permissions are limited to reading assigned tasks and optionally updating their status.
- Owner/Admin public registration is disabled in both API and UI.
- Apply migrations through `006_identity_security.sql` using `npm run migrate`.
- Configure `PUBLIC_APP_URL`, `PUBLIC_API_URL`, `APP_ORIGIN`, `RESEND_API_KEY`, `EMAIL_FROM` and `PLATFORM_OPERATOR_EMAILS` as backend secrets.
- Prefer serving frontend and API from the same HTTPS origin. GitHub Pages is static-only and cannot host the API or database.
- Apply migration `005_customer_portals.sql` using `npm run migrate` before using customer invitations.
- Configure `PUBLIC_APP_URL` to the public frontend URL, `APP_ORIGIN` to the exact browser origin, and `PLATFORM_OPERATOR_EMAILS` to explicitly authorised platform-operator email addresses.
- For a cross-site frontend/API deployment, configure HTTPS and `COOKIE_SAME_SITE=none`; cookies must remain Secure in production. The API and PostgreSQL database must be hosted separately; GitHub Pages hosts only static frontend files.
- The Admin workspace currently provides platform account/organisation/request overview. It is not a full support, billing or governance console yet.
- Customer portal shows linked projects (where tasks connect a customer to a project), tasks, invoices, website requests linked to that customer, and support tickets. Customers can submit a support request that is automatically scoped to their own linked CRM customer; inactive accounts are blocked on customer portal API routes. Owners can link website requests to a CRM customer using `PATCH /api/v1/organizations/:organizationId/website-orders/:id/customer`. Records without an explicit customer link are intentionally not exposed.


### Customer invitation URL configuration

When the public frontend is GitHub Pages and the API is hosted separately, set these server-only API variables so copied invitation links open the correct page and know which API to contact:

- `PUBLIC_APP_URL=https://gkbusiness.github.io/Me94`
- `PUBLIC_API_URL=https://YOUR-API-HOST` (the real HTTPS API origin; no trailing slash)

The invitation URL contains a short-lived, single-use activation token and the public API origin. Do not put database credentials or session secrets in that URL. For cross-site cookie sessions, configure `APP_ORIGIN=https://gkbusiness.github.io`, `COOKIE_SAME_SITE=none`, HTTPS and secure cookies. Browser third-party-cookie restrictions can still affect cross-site sessions; a same-site custom domain/reverse proxy is preferable for production.

See [`docs/AUTHENTICATION-OPERATIONS.md`](docs/AUTHENTICATION-OPERATIONS.md) for the provisioning, email, hosting, migration and production release checklist.
