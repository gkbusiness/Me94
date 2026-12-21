# BusinessOS — Master Product Blueprint

**Status:** target scope. Features are planned unless explicitly verified in FEATURE-STATUS.md.

## Mission and experience
One coherent business operating workspace from solo operator to multi-entity enterprise. Hindi + English; premium light-first UI; optional dark mode; mobile-first and desktop polished; accessible controls, visible focus, reduced motion, and clear loading/error/empty/offline states. **No sidebar anywhere**: top bar, horizontal tabs, breadcrumbs, command search, contextual panels and mobile bottom navigation/menu sheets. Sample data must be labelled and never presented as real results.

## User groups and surfaces
Visitor, business owner, organization admin, manager, staff, customer and restricted platform operator. Surfaces: public site, owner/admin workspace, staff workspace, customer portal and platform operations console. Every surface obeys no-sidebar.

## Modules
- **Platform:** accounts, sign-in/out, recovery, MFA, organizations, branches, teams, memberships, invitations, roles, permissions, preferences, audit and data export/deletion.
- **Business operations:** CRM (leads, contacts, accounts, pipeline, activities); projects (milestones, tasks, assignments, comments, files); calendar; quotes, orders, invoices, expenses; products, services, inventory, vendors and fulfillment; documents and approvals.
- **Customer:** directory/timeline, customer portal, service requests, support tickets, feedback and communication preferences.
- **Growth/publishing:** website builder, pages, forms, assets, SEO, domains, campaigns, social calendar, lead capture, sales offers, referrals and analytics.
- **People/learning:** staff lifecycle, onboarding, knowledge base, SOPs, academy, courses, lessons, quizzes and help center.
- **AI/automation:** provider-neutral gateway, local-model option, permission-aware retrieval/tools, human approvals, triggers, schedules, retries, run history and usage/safety telemetry.
- **Enterprise:** multiple entities, advanced policy, audit exports, retention, legal hold, backup/restore, data residency, SSO/SCIM when justified, SLA and incident management.

## Pricing
Target plans: Starter, Professional, Business, Advanced, Enterprise. Prices, quotas, taxes, billing provider and entitlements are undecided. No public pricing or checkout until owner approval and legal/tax review. Enforce entitlements server-side.

## Definition of done
Linked requirements; Hindi/English and mobile/desktop UI; API auth, tenant scope and permissions; migrations and rollback; passing unit/integration/browser tests; accessibility and reduced-motion checks; security/logging/backup/failure review; docs updated; staging release and owner acceptance.

## First-release non-goals
Microservices by default; unreviewed accounting/tax engine; autonomous consequential AI actions; direct payment-card storage; claiming static hosting is a full SaaS backend.
