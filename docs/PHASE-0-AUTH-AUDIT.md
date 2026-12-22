# BusinessOS — Phase 0 Authentication Audit

**Audit date:** 2026-12-22  
**Repository:** `gkbusiness/Me94`  
**Branch inspected:** `main`  
**Scope:** Sign-in, registration policy, identity, sessions, invitations, database and deployment readiness.  
**Change policy:** Audit only. No application source, credentials, database or hosting configuration changed during this audit.

## 1. Current repository baseline

The repository is not an empty starter. It contains a static GitHub Pages frontend, an Express 5 API foundation, PostgreSQL migrations, role-specific portal pages, customer portal routes, automated tests, Docker Compose for local PostgreSQL, and a Railway deployment descriptor.

The current backend stack is Node.js / Express / PostgreSQL with Argon2id password hashing and PostgreSQL-backed express-session storage. Do not replace this with Supabase without a separate architecture decision and migration justification.

GitHub Pages is static hosting and cannot run the API or PostgreSQL. `railway.json` describes a possible Railway deployment, but repository configuration alone does not prove that a Railway service, database, domain, environment variables, or live deployment exists.

## 2. Existing implementation observed

| Area | Evidence | Audit status |
|---|---|---|
| Portal entry | `sign-in.html` | Present |
| Owner sign-in | `owner-sign-in.html`, `portal-login` route | API/UI foundation present |
| Owner public registration | Owner page toggle, `POST /api/v1/auth/register`, `assets/account.js` | Present; conflicts with newly approved registration policy |
| Admin sign-in | `admin-sign-in.html`, `PLATFORM_OPERATOR_EMAILS` check | Allowlist-based foundation present |
| Customer sign-in | `customer-sign-in.html`, portal login | Invitation-linked customer accounts only |
| Customer activation | `customer-activate.html`, token hash, 48-hour expiry, one-use acceptance | Foundation present |
| Staff invitations | No staff invitation schema or route found | Missing |
| Password recovery | No recovery-token schema or route found | Missing |
| Email verification | No verification-token schema or route found | Missing |
| Password storage | Argon2id | Present |
| Session storage | PostgreSQL session table and express-session | Present |
| Session rotation | Session regeneration on login/activation | Present |
| Authentication throttling | express-rate-limit in process memory | Development foundation; not shared across instances |
| Input validation | Zod schemas | Present on inspected auth routes |
| Tenant membership | Organization membership checks in API middleware | Partial foundation; comprehensive default-deny/RLS verification not established |
| Audit events | Organization/customer invite and activation events | Partial foundation |
| Email delivery | Invitation endpoint returns a copyable activation URL | No delivery provider/integration found |
| Live backend | Railway descriptor and local Docker Compose | Deployment not verified |

## 3. Policy conflict requiring correction

The current application permits unauthenticated Owner workspace creation through:
- `POST /api/v1/auth/register`
- the Owner page's "Create a new owner workspace" mode
- the workspace account dialog's "Create workspace" action in `assets/account.js`

This conflicts with the approved policy:

- Public registration: Customers only.
- Staff: invitation only.
- Owner: authorized provisioning only; no public Owner registration.
- Global Admin: authorized provisioning only; no public Admin registration.

The public Owner registration endpoint and every UI entry point must be disabled or replaced with a controlled provisioning process before authentication is released. Merely hiding a button is insufficient; the API must reject public Owner creation.

## 4. Customer registration and account-linking boundary

The current customer flow is invitation-only. The approved phrase "Customers only" authorizes customer registration, but it does not authorize a newly registered customer to see an organization's records.

Safe implementation boundary:
1. A customer may create only a customer identity (not an organization, Owner membership, Staff membership or Admin role).
2. A new account must remain unlinked / pending until email ownership and the relevant customer-to-organization relationship are verified.
3. Customer data is returned only after a server-verified link to the exact CRM customer record.
4. A customer cannot choose an organization/customer ID and thereby grant themselves access.
5. Existing one-time invitation activation may be retained as a controlled linking/activation path.

The precise customer verification and linking workflow must be documented before implementation. No email provider is currently configured, so email verification and recovery delivery are blocked until a free-first provider/approach is selected and tested. No paid service may be activated without approval.

## 5. Security and deployment gaps

- Password reset and email verification are absent from the inspected routes/schema.
- The current auth limiter is in-memory and is not suitable for multi-instance production deployment.
- The browser currently asks users to enter an API base URL. This is not an acceptable polished production onboarding flow.
- Cross-origin cookie deployment requires deliberate exact-origin CORS, trusted proxy, HTTPS, and SameSite/Secure configuration. Browser third-party-cookie restrictions make an unrelated GitHub Pages frontend plus API hostname a deployment risk. Prefer a same-site custom domain/reverse-proxy architecture where feasible; validate before choosing.
- No PostgreSQL row-level security policies were found in the inspected migrations.
- Existing tests assert route/source patterns and invitation-token properties, but they do not prove full browser login, recovery, authorization or cross-tenant runtime behavior.
- No live database, production secrets, email delivery, backup restore, external penetration test or production deployment was verified in this audit.
- Admin allowlist verification exists, but controlled creation/rotation/revocation of platform operator accounts needs a documented operational process.

## 6. Recommended implementation sequence

1. Lock the registration policy at both API and UI layers; remove public Owner/Admin creation.
2. Define customer-only signup, email verification and safe pending/unlinked state.
3. Add secure password reset with hashed, single-use, expiring tokens.
4. Add controlled Owner/Admin provisioning (no public role selection or self-elevation).
5. Add Staff invitation, acceptance, membership and permission-scoped access.
6. Complete session expiry/revocation, shared rate limiting, CSRF/origin controls and security headers for the chosen deployment topology.
7. Complete organization membership authorization and PostgreSQL tenant isolation, including cross-tenant denial tests.
8. Select and verify free-first API/database/email hosting. Do not create paid services or enter payment details without explicit approval.
9. Add integration and browser end-to-end tests, then deploy only after release gates pass.

## 7. Release gates

Authentication is not production-complete until all of the following are demonstrated:
- Customer-only public registration cannot create Owner/Admin/Staff privileges.
- Owner/Admin accounts can only be provisioned through controlled authorized procedures.
- Staff invitations are single-use, expiring and organization-scoped.
- Customer identity is verified and linked server-side before any customer data is visible.
- Login, logout, session rotation, expiry, revocation, verification and recovery pass integration tests.
- Cross-role and cross-tenant denial tests pass.
- Cookie/CORS/CSRF settings are validated against the actual deployed domain topology.
- Secrets are held only in the backend hosting secret store; no secret is committed to Git.
- Backup/restore and operational monitoring are verified.
- CI and deployment runs pass for the exact release commit.

## 8. Audit conclusion

**Phase 0 authentication audit: findings recorded; implementation not started.**

The existing Node.js/PostgreSQL foundation should be preserved and hardened incrementally. The most important immediate policy defect is public Owner registration. The most important product gaps are customer self-registration/verification, password recovery, Staff invitations and controlled Owner/Admin provisioning. Production authentication remains unverified until a backend, database, email delivery and secure domain configuration are actually deployed and tested.
