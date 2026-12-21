# BusinessOS

A bilingual (Hindi + English), mobile-first business operations workspace. The current public release is an early browser-based prototype, not a production SaaS platform.

## Live demo

When the GitHub Pages deployment workflow succeeds, the static prototype is available at:

**https://gkbusiness.github.io/Me94/**

Deployment is automated by [Deploy BusinessOS to GitHub Pages](.github/workflows/deploy-pages.yml). Check [GitHub Actions](https://github.com/gkbusiness/Me94/actions) for the latest deployment result.

## Current release scope

- Responsive light-first interface with no sidebar.
- English and Hindi interface switching.
- Browser-local customer demo: create and search.
- Browser-local task demo: create and complete/reopen.
- Module catalogue preview.
- Installable Progressive Web App (PWA) manifest and app icon.
- Offline app-shell caching through a versioned service worker; browser-local records remain on that device.
- Node syntax and basic behavior checks in GitHub Actions.

## Important limitations

This is a **demo prototype**. Customer and task data are stored in the current browser only. They are not synchronized across devices or users and should not be used for sensitive or production business records.

Not yet implemented or production-verified: server API, persistent database, authentication, organization and tenant isolation, role-based authorization, billing, backups, AI execution, audit service, and production operations. Do not interpret the interface or roadmap as proof that these capabilities are available.

## Product principles

- Hindi + English.
- Mobile-first, accessible, responsive UI; optional dark mode.
- **No sidebar anywhere** — use top navigation, tabs, breadcrumbs and contextual panels.
- Free/open-source-first dependencies; document paid services and alternatives.
- Security, privacy, tenant isolation, auditability and backups before production data.
- Preserve working code and data; make incremental, reversible changes.

## Product scope

Planned modular workspace covering CRM, customers, staff, projects, tasks, orders, invoices, expenses, inventory, websites, marketing, learning, support, analytics, AI and automation.

## Project documents

- [Phase 0 audit](docs/PHASE-0-AUDIT.md)
- [Architecture](ARCHITECTURE.md)
- [Master blueprint](MASTER-BLUEPRINT.md)
- [Requirements](REQUIREMENTS-REGISTER.md)
- [Feature status](FEATURE-STATUS.md)
- [Roadmap](IMPLEMENTATION-ROADMAP.md)
- [Security](SECURITY-AND-PRIVACY.md)
- [Contributing](CONTRIBUTING.md)

Documentation describes plans and status; it is not itself a delivered feature.
