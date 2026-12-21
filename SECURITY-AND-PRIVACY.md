# BusinessOS — Security and Privacy Baseline

**Status:** initial API controls implemented; production security gates remain open.

## Implemented in the initial API foundation
- Argon2id password hashing; plaintext passwords are never stored.
- Server-side PostgreSQL sessions; HttpOnly, SameSite cookies and session rotation on login.
- Parameterized SQL and Zod validation on initial auth inputs.
- Helmet security headers, configured CORS and mutation Origin checks.
- Authentication rate limit for a single-process development server.
- Membership verification before the initial organization-members listing endpoint.
- Initial audit event for organization creation.

## Required before production
- Email verification, password reset, MFA and secure recovery.
- Complete default-deny RBAC on every route, job and data operation.
- PostgreSQL row-level security and comprehensive cross-tenant tests.
- CSRF defense reviewed for deployment topology and all cookie-authenticated mutations.
- Shared/distributed rate limiting; current in-memory limiter is not multi-instance safe.
- Audit events for all sensitive changes and privileged access.
- TLS, secret manager, dependency/secret scans, monitoring and incident response.
- Private object storage, retention/export/deletion controls and tested encrypted backups.
- Independent security review and remediation of critical/high findings.

## Tenant isolation

Derive tenant context from verified authenticated membership. Never trust a client tenant ID without membership validation. Scope every query, write, export, file, cache, notification and queued job. The initial members endpoint is only a first implementation example; it does not establish complete isolation.

Do not claim penetration testing or compliance certification without a scoped assessment.
