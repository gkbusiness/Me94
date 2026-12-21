# Contributing to BusinessOS

## Safe workflow

1. Read the product blueprint, architecture, requirements and security baseline.
2. Create a focused branch from the current default branch.
3. Inspect the existing code and tests before editing.
4. Make the smallest coherent change; preserve working behavior and user data.
5. Add or update tests and documentation.
6. Run formatting, lint, type checks and relevant tests.
7. Update `FEATURE-STATUS.md` and requirement statuses only with evidence.
8. Open a pull request with purpose, screenshots (if UI), test results, risks and rollback notes.

## Non-negotiable product constraints

- No sidebar anywhere, including admin, staff, customer, mobile, mock/demo and empty screens.
- Hindi and English must be supported by locale resources.
- Light-first responsive design; dark mode is optional.
- Free/open-source-first dependencies. Document licensing, cost and alternatives.
- Never commit secrets, credentials, customer data or real production exports.
- Never label a planned or mocked capability as complete.

## Pull request checklist

- [ ] Requirements and acceptance criteria linked.
- [ ] Existing behavior preserved or migration explained.
- [ ] Tests added/updated and passing.
- [ ] Tenant and permission checks included where applicable.
- [ ] Hindi and English reviewed.
- [ ] Mobile and desktop layouts reviewed.
- [ ] Keyboard, focus and reduced-motion behavior checked.
- [ ] No sidebar introduced.
- [ ] No secrets or private data included.
- [ ] Docs and feature status updated.
