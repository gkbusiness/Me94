# BusinessOS

A premium, bilingual (Hindi + English) business platform concept with a responsive product landing page and a separate browser-based workspace prototype.

## Live website

- Product landing page: https://gkbusiness.github.io/Me94/
- Workspace demo: https://gkbusiness.github.io/Me94/app.html

GitHub Pages deployment is automated by [Deploy BusinessOS to GitHub Pages](.github/workflows/deploy-pages.yml). Check [GitHub Actions](https://github.com/gkbusiness/Me94/actions) for the latest deployment result.

## Current release

- Premium responsive product landing page with top navigation and no sidebar.
- English/Hindi language switch and mobile navigation.
- Product preview, platform overview, workflow explanation, module catalogue and product principles.
- Separate interactive workspace demo with overview, customer directory, tasks and module catalogue.
- Browser-local customer and task sample records.
- Installable PWA manifest, app icon and versioned offline app shell.
- Automated JavaScript syntax checks and Node test suite.

## Important limitations

This is a **static prototype**, not a production SaaS service. Customer and task data are stored in the current browser only. They are not synchronized between users or devices and are not suitable for sensitive or production business records.

Not yet implemented or production-verified: deployed server API, managed PostgreSQL database, production authentication and account recovery, organization and tenant isolation, server-side role-based authorization, audit service, billing, backups, AI execution, monitoring and incident response. The interface and product roadmap do not imply that these capabilities are live.

## Local development

Requires Node.js 20 or later.

```sh
npm run check
npm test
```

Serve the repository root with any static HTTP server to preview the site. Open `index.html` for the product page and `app.html` for the workspace demo.

## Product principles

- Hindi + English.
- Responsive, accessible, light-first UI.
- No sidebar; use top navigation, tabs and contextual panels.
- Secure-by-design architecture before production customer data.
