# BusinessOS — Master Product Blueprint

**Status:** product scope baseline. Features below are planned unless the feature register explicitly says implemented.

## Product mission

Provide one coherent operating workspace for running and growing a business, from a solo operator to a multi-entity enterprise, without forcing users to stitch together disconnected tools.

## Experience contract

- Hindi and English, with language choice retained across sessions.
- Premium light-first visual system; dark theme optional.
- Absolutely no sidebar anywhere. Navigation uses a top bar, horizontal tabs, breadcrumbs, command search, contextual panels and mobile bottom navigation/menu sheets.
- Responsive from small Android screens to wide desktop displays.
- Fast, calm, accessible UI with purposeful motion and reduced-motion support.
- Clearly label sample data; never present mock metrics as real customer/business results.
- Provide useful empty, loading, error, offline and permission-denied states.

## User groups

1. Visitor / prospect
2. Business owner
3. Organization administrator
4. Manager
5. Staff member
6. Customer / client
7. Platform operator (restricted, audited access)

## Product surfaces

- Public marketing website and documentation
- Owner and administrator workspace
- Staff workspace
- Customer portal
- Platform operations console

All surfaces follow the no-sidebar rule.

## Module catalogue

### Platform foundation
- Accounts, sign-up, sign-in, sign-out, password recovery and MFA
- Organizations, branches, teams, memberships and invitations
- Role-based and scoped permissions
- User profile, preferences, language and notification settings
- Audit trail, security events and data export/deletion workflows

### Business operations
- CRM: leads, contacts, organizations, pipeline, activities and reminders
- Projects: milestones, tasks, assignments, comments and files
- Calendar, meetings and scheduling
- Orders, quotes, invoices, expenses and payment reconciliation
- Products, services, stock, vendors, purchase and fulfillment
- Documents, templates and approval workflows

### Customer experience
- Customer directory and relationship timeline
- Customer portal, service requests and support tickets
- Feedback, satisfaction and communication preferences
- Customer-specific documents, invoices and project status

### Growth and publishing
- Website builder, pages, forms, assets, SEO and domain publishing
- Landing pages, campaigns, social content calendar and lead capture
- Sales pipeline, offers and referral tracking
- Analytics, dashboards and exportable reports

### People and learning
- Staff directory, onboarding and access lifecycle
- Internal knowledge base and SOPs
- Academy, courses, lessons, quizzes and completion tracking
- Help center and guided product onboarding

### AI and automation
- Provider-neutral AI gateway with configurable local or hosted models
- Permission-aware retrieval and tool execution
- Human approval for consequential actions
- Workflow builder, triggers, schedules, retries and run history
- Usage, cost, latency and safety observability

### Enterprise governance
- Multiple organizations/entities and branches
- Fine-grained permissions and approval policies
- Audit exports, retention and legal hold controls
- Backup, restore and disaster recovery
- Data residency and provider configuration
- SSO/SCIM and advanced identity integrations (later milestone)
- SLA, observability and incident management

## Pricing architecture

Target plans: Starter, Professional, Business, Advanced and Enterprise. Exact prices, quotas, taxes, billing provider and feature entitlements are **not decided**. Do not advertise a price or activate paid checkout until owner approval and legal/tax review. Entitlements must be enforced by the backend, not only hidden in the UI.

## Design and interaction system

- Semantic design tokens for color, spacing, typography, radii, elevation and motion.
- Consistent components: buttons, forms, tables, cards, dialogs, menus, tabs, toast messages and data visualizations.
- Motion profiles: instant, subtle, expressive; default subtle and honor reduced-motion.
- Avoid animation that blocks task completion or causes layout shifts.
- Use responsive data tables with clear mobile alternatives.
- No deceptive urgency, fake activity, fabricated testimonials or unlabelled demo data.

## Definition of done

A module is complete only when:
1. Requirements and acceptance criteria are linked.
2. UI works in Hindi and English and at mobile/desktop widths.
3. API validates authentication, tenant scope and permissions.
4. Data migrations and rollback strategy exist.
5. Unit, integration and browser tests pass.
6. Accessibility and reduced-motion checks pass.
7. Security, logging, backup and failure behavior are reviewed.
8. Documentation and feature status are updated.
9. A release candidate is deployed to staging and owner acceptance is recorded.

## Explicit non-goals for the first release

- Microservices by default
- Custom accounting/tax engine without professional review
- Unreviewed autonomous AI actions
- Storing payment-card data directly
- Pretending static hosting is a complete SaaS backend
