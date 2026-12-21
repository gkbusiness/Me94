# BusinessOS — Security and Privacy Baseline

**Status:** required controls and review checklist; this document is not evidence that controls are implemented.

## Identity and access
- Use a proven password-hashing algorithm (Argon2id preferred where supported); never store plaintext or reversible passwords.
- Secure, HttpOnly, SameSite cookies for browser sessions; rotate identifiers after login/privilege change and revoke on logout/recovery.
- MFA support, recovery codes and abuse-resistant recovery workflow.
- Enforce authorization server-side on every request and background job.
- Default-deny permissions; least privilege; separate platform operator access from tenant administrator access.

## Tenant isolation
- Derive tenant context from verified membership.
- Scope every query, write, export, file, cache key, notification and queued job.
- Never trust a client-provided tenant ID without membership validation.
- Add cross-tenant denial tests for every resource type.
- Audit platform support access and require justification.

## Application and API
- Validate and normalize untrusted input.
- Use CSRF protection where cookie-authenticated state-changing requests require it.
- Apply rate limits, request size limits, secure headers and safe CORS policy.
- Prevent SQL injection with parameterized queries; prevent XSS with contextual output encoding and safe content sanitization.
- Verify webhook signatures and make webhook handling idempotent.
- Do not expose stack traces, internal IDs unnecessarily or secrets in errors.

## Data and files
- TLS in transit; encryption at rest through platform/database/storage controls.
- Private object storage, short-lived signed links and tenant-scoped authorization.
- Define retention, export, correction and deletion workflows.
- Keep production data out of development fixtures and logs.
- Backups must be encrypted, access controlled and restore-tested.

## AI and automation
- Treat prompts, retrieved documents and tool outputs as untrusted input.
- Enforce user and tenant permissions before retrieval and again before tool execution.
- Use tool allowlists and least-privilege credentials.
- Require human approval for financial, external communication, deletion, publishing or permission-changing actions.
- Record model/provider, usage, action, approval and result metadata without logging secrets or unnecessary personal data.

## Supply chain and operations
- Pin and review dependencies; automate vulnerability alerts and updates.
- Run secret scanning and dependency scanning in CI.
- Keep secrets in deployment secret stores; rotate and revoke exposed credentials.
- Maintain audit logs, monitoring, incident response and rollback procedures.
- Test restore and recovery objectives.

## Release security gates
- [ ] Authentication and session tests pass.
- [ ] Authorization tests cover each role and action.
- [ ] Cross-tenant negative tests pass for APIs, files, jobs, exports and caches.
- [ ] Input validation, CSRF, XSS and rate-limit checks reviewed.
- [ ] Dependency and secret scans pass; findings triaged.
- [ ] Backup restore drill completed.
- [ ] AI tools have permission checks and approval gates.
- [ ] Privacy, retention and deletion behavior documented.
- [ ] No unresolved critical/high security issue accepted without explicit risk sign-off.

Do not claim a penetration test, compliance certification or complete security review unless an independent, scoped assessment actually occurred.
