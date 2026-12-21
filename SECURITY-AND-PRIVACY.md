# BusinessOS — Security and Privacy Baseline

**Status:** required controls; this document does not prove they are implemented.

## Identity and access
Use a proven password hash (Argon2id preferred); never store plaintext/reversible passwords. Use Secure, HttpOnly, SameSite browser cookies; rotate sessions after login/privilege changes and revoke on logout/recovery. Support MFA and safe recovery. Enforce authorization on every request and job; default deny and least privilege.

## Tenant isolation
Derive tenant context from verified membership. Scope every query, write, export, file, cache, notification and queued job. Never trust a client tenant ID without membership validation. Add cross-tenant denial tests for every resource. Audit platform support access.

## Application and API
Validate untrusted input; use CSRF protection where cookie-authenticated mutations require it; apply rate/request limits, secure headers and restrictive CORS. Use parameterized SQL, contextual output encoding and safe sanitization. Verify webhook signatures and make processing idempotent. Never expose stack traces or secrets.

## Data and files
TLS in transit; encryption at rest through platform/database/storage controls. Private object storage, short-lived signed links and tenant-scoped authorization. Define retention/export/correction/deletion. Keep production data out of fixtures/logs. Encrypt, restrict and restore-test backups.

## AI and automation
Treat prompts, retrieved documents and tool outputs as untrusted. Check user/tenant permissions before retrieval and tool execution. Use allowlists and least-privilege credentials. Require human approval for financial, external communication, deletion, publishing or permission changes. Avoid logging secrets or unnecessary personal data.

## Supply chain and operations
Pin/review dependencies; automate vulnerability alerts; run secret and dependency scans in CI. Store secrets in deployment secret stores and rotate exposures. Maintain audit logs, monitoring, incident response, rollback and tested recovery.

## Release gates
- [ ] Authentication/session tests pass.
- [ ] Authorization covers each role/action.
- [ ] Cross-tenant tests cover APIs, files, jobs, exports and caches.
- [ ] Input validation, CSRF, XSS and rate limits reviewed.
- [ ] Dependency/secret scans pass and findings triaged.
- [ ] Backup restore drill complete.
- [ ] AI tools have permission checks and approval gates.
- [ ] Privacy, retention and deletion documented.
- [ ] No unresolved critical/high issue without explicit risk sign-off.

Do not claim penetration testing or compliance certification without a scoped assessment.
