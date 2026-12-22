# BusinessOS Authentication — Operations and Release Checklist

## Implemented in this branch

- Customer-only public registration. It creates a user identity only; it does not create an organisation, membership, Owner role, Admin role or Staff role.
- Email verification tokens are cryptographically random, stored as SHA-256 hashes, expire after 30 minutes and are consumed once.
- Password reset tokens are hashed, expire after 30 minutes, are consumed once, and password changes revoke the user's existing PostgreSQL sessions.
- Owner and Global Admin public registration is disabled. Their accounts are provisioned by the operator CLI.
- Customer CRM invitations remain organisation-scoped, single-use and 48-hour expiry. An already verified customer identity can accept an invitation to link to the exact CRM customer record.
- Staff invitations are organisation-scoped, single-use and 48-hour expiry. Staff accounts receive only the explicitly stored allowlisted permissions.
- Initial Staff Workspace exposes only tasks assigned to the authenticated staff member. Status updates are possible only with the `tasks.update_status` permission and only on that member's own assigned task.
- Auth attempt throttling is shared through PostgreSQL, not an in-memory per-process counter.
- Session cookies are HttpOnly, Secure in production, and use a configurable SameSite policy.
- Owner/Admin/Customer/Staff portal selection is never treated as authorization; the API validates the account's actual membership or operator allowlist.

## Current security boundaries

- The application uses its existing Node.js / Express / PostgreSQL stack. It does not introduce Supabase or a paid API.
- Customer signup alone does not grant access to customer records. A verified identity must accept the business's invitation, which links the identity to one exact CRM customer row.
- Staff invitation activation currently creates a new staff identity. An email already attached to another BusinessOS identity must be resolved by an operator before staff access is granted.
- Staff permissions currently support `tasks.read` and `tasks.update_status`. All other business modules remain inaccessible to Staff through the existing Owner-only organization middleware.
- Global Admin authorization uses the backend-only `PLATFORM_OPERATOR_EMAILS` allowlist. The provisioning CLI refuses to create an Admin unless the email is already in that allowlist.
- The database schema and route-level filters provide organization scoping. PostgreSQL Row Level Security policies have **not** been enabled; do not claim database-enforced RLS or production-grade tenant isolation until a dedicated DB-role/context design and cross-tenant integration suite are completed.
- No MFA, magic-link login, social login, email change flow, multi-organization staff switcher or independent security audit is included.
- Static/unit tests do not replace live database, browser, deployment, abuse, or penetration tests.

## Email delivery

The code supports the Resend email HTTP API through the built-in Node.js `fetch`; no extra package is required. This does not create a Resend account or activate a paid plan.

Required backend-only environment variables:
- `RESEND_API_KEY`: secret API key from the chosen email provider.
- `EMAIL_FROM`: sender identity verified with that provider.
- `PUBLIC_APP_URL`: public origin serving the auth pages.
- `PUBLIC_API_URL`: public origin serving the API.

In local development, if no email credentials are set, action URLs are returned as development-only links so flows can be tested. Production deliberately refuses customer registration and staff/customer invitations if email delivery is not configured. Do not expose development action URLs in production.

## Provisioning Owner and Global Admin identities

Run this command on a trusted machine with the production database connection available. Do not put the password in the command arguments or commit it to a file.

Owner:
```sh
read -s -p "Temporary Owner password: " PROVISION_PASSWORD; printf '\n'; export PROVISION_PASSWORD
npm run provision:identity -- owner owner@example.com "Owner Name" "Business Workspace"
unset PROVISION_PASSWORD
```

Global Admin:
1. Add the exact normalized email to the backend secret `PLATFORM_OPERATOR_EMAILS`.
2. Set `PROVISION_PASSWORD` only in the trusted terminal environment.
3. Run:
```sh
read -s -p "Temporary Admin password: " PROVISION_PASSWORD; printf '\n'; export PROVISION_PASSWORD
npm run provision:identity -- admin admin@example.com "Platform Operator"
unset PROVISION_PASSWORD
```

The CLI writes a verified identity and, for Owner, creates the initial organization and owner membership in one transaction. It does not print the password. Rotate the temporary environment variable immediately after use. Use a secure password manager rather than reusing an existing password.

## Backend deployment topology

GitHub Pages is static hosting and cannot run Express or PostgreSQL. For the first real authentication deployment, prefer serving the app pages and API from the **same HTTPS origin** using the existing Express static-page routes and a managed PostgreSQL database. This avoids third-party-cookie blocking that can affect a GitHub Pages frontend calling an unrelated API hostname.

If a separate frontend and API origin is chosen, configure exact CORS/Origin values and test real browsers with third-party cookies disabled. Cross-site cookies require `COOKIE_SAME_SITE=none` and `Secure` in production, but this does not override browser third-party-cookie blocking.

Minimum production environment:
- `NODE_ENV=production`
- `PORT` supplied by the host
- `DATABASE_URL` and `DATABASE_SSL=true` where required
- `SESSION_SECRET` with at least 32 random characters
- `APP_ORIGIN` set to the exact browser origin
- `PUBLIC_APP_URL` and `PUBLIC_API_URL` set to the same HTTPS origin for same-origin deployment
- `PLATFORM_OPERATOR_EMAILS` containing only explicitly authorized Global Admin addresses
- `RESEND_API_KEY` and `EMAIL_FROM` after email sender verification
- `TRUST_PROXY=true` only when the app is behind exactly one trusted reverse proxy
- `COOKIE_SAME_SITE=lax` for same-origin/same-site deployment

Never put database credentials, session secrets, email API keys or platform allowlists in frontend files, query strings, GitHub Pages or committed repository files.

## Database migration and checks

After the backend is deployed with the correct environment variables:

```sh
npm install
npm run migrate
npm run check
npm test
npm run api
```

Migration `006_identity_security.sql` adds email verification state, hashed action tokens, Staff permissions/invitations and shared auth throttling. Existing accounts are marked verified based on their original account creation timestamp to preserve existing access; newly registered customer accounts are unverified until they complete the email flow.

## Release gates still required before real customer use

- Provision the database and API host, then apply migrations in order.
- Verify the sender domain and configure the email provider key as a backend secret.
- Configure same-origin HTTPS hosting and test cookie/session behavior on Android Chrome and desktop browsers.
- Test registration, verification, customer invitation linking, Owner/Admin provisioning, Staff invitation, login, logout, expiry and password reset against a real staging database.
- Test cross-tenant access denial, inactive-account denial, staff permission denial, task assignment scoping, token replay, token expiry, CSRF/Origin rejection and rate limiting.
- Add database backup/restore drills, monitoring, alerting and operational access revocation.
- Complete a dedicated PostgreSQL RLS design or formally approve the documented application-level tenant boundary.
- Complete independent security review before storing real customer business data.

**Status:** Implementation code is being prepared for review. Production identity service is not live until the operator completes the hosting, database, email sender and secret configuration steps above. No paid service has been activated by this repository change.

## Render deployment blueprint (free preview/staging only)

The repository now includes a render.yaml Blueprint for the existing Express app. It serves the public HTML pages, /assets, /platform, and the API from one HTTPS origin. It does not create a database, configure email delivery, provision an Owner, or enable production-grade availability.

1. In the hosting dashboard, create a Blueprint from this repository and select the auth/complete-identity-system branch for review deployment.
2. Create or select an external PostgreSQL database with a documented ongoing retention policy. Set its connection string as the Render service secret DATABASE_URL; keep DATABASE_SSL=true when the provider requires TLS.
3. Do not use Render's free PostgreSQL database for persistent BusinessOS data: Render currently documents that its free database expires after 30 days. Render's free web service also sleeps after 15 minutes of inactivity, so this blueprint is for preview/staging, not a business-critical production promise.
4. SESSION_SECRET is generated by the Blueprint. The server derives APP_ORIGIN, PUBLIC_APP_URL and PUBLIC_API_URL from Render's RENDER_EXTERNAL_URL when explicit values are not supplied.
5. Configure RESEND_API_KEY and a verified EMAIL_FROM only after an email provider account and sender are deliberately set up. Until then, production email-dependent signup/verification flows will not complete.
6. Confirm /health, then run the full real-database authentication and cross-tenant test checklist above before inviting anyone.
7. Keep autoDeploy disabled until the deployment is reviewed. No provider account, database, email service, or paid resource is created by committing render.yaml.

A free sleeping service and a database's free allowance are not a production SLA. Check current provider terms, data retention, quotas and age/account requirements before creating an account. If the provider requires an adult account, a parent/guardian must own and manage that account. Never paste credentials or API keys into chat or commit them to Git.
