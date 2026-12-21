# Contributing to BusinessOS

1. Read blueprint, architecture, requirements and security baseline.
2. Create a focused branch from current default branch.
3. Inspect code/tests before editing.
4. Make the smallest coherent change; preserve working behavior/data.
5. Add/update tests and documentation.
6. Run formatting, lint, type checks and relevant tests.
7. Update status/requirements only with evidence.
8. Open a PR with purpose, screenshots (if UI), test results, risks and rollback notes.

## Non-negotiable
- No sidebar anywhere: admin, staff, customer, mobile, demo or empty screens.
- Hindi and English via locale resources.
- Light-first responsive design; dark mode optional.
- Free/open-source-first; document licenses, costs and alternatives.
- Never commit secrets, credentials, customer data or production exports.
- Never mark a mock or plan as complete.

## Pull request checklist
- [ ] Requirements and acceptance criteria linked.
- [ ] Existing behavior preserved or migration explained.
- [ ] Tests added/updated and passing.
- [ ] Tenant and permission checks included where relevant.
- [ ] Hindi and English reviewed.
- [ ] Mobile and desktop reviewed.
- [ ] Keyboard/focus/reduced-motion checked.
- [ ] No sidebar introduced.
- [ ] No secrets/private data.
- [ ] Docs and feature status updated.
