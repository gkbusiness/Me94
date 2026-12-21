# BusinessOS Experience Center

## Purpose
The Experience Center is a public-facing showroom for the founder's website-development service. It helps prospective customers explore business-specific website directions, understand the purpose and value of features, try safe sample interactions, and request a website discussion.

## Current implementation
- Public entry: `experience-center.html`
- Styles: `assets/experience-center.css`
- Interaction and catalogue data: `assets/experience-center.js`
- Landing-page entry: Experience Center section and top navigation in `index.html`
- Offline shell: `service-worker.js`
- Current catalogue: 10 starter concepts — Restaurant & Café; Wedding & Event Decoration; Salon & Beauty Studio; Retail & Boutique Store; Coaching & Training; Photography Studio; Real Estate & Property; Creative & Digital Agency; Home & Local Services; Event Planner & Venue.
- Search includes business types, services and feature descriptions. Industry filters and A–Z sorting are available.
- Preview supports desktop, tablet and mobile widths.
- Each listed feature explains: why it exists, business benefit, customer experience, how to use it, and how it helps.
- Sample enquiry validation runs in the browser only. It does not send data or create a real lead.
- Website request CTA opens a GitHub issue draft; the visitor must review and submit it.

## Catalogue truth and quality
The 25,000+ curated-combination goal is a future target, not the current catalogue size. The current public count is derived from the actual starter data array. Do not publish a target as an achieved count. Do not present a concept preview as a completed customer website, real booking engine, live payment flow, production store, or connected CRM.

## Future catalogue dimensions
Industry and sub-type; business model and customer journey; page architecture; layout and components; brand palette and typography; motion and interaction; feature set and integration requirements; language and region; accessibility; device behavior; plan availability and limitations.

## Required metadata for each future demo
Stable ID, name, industry, sub-type, tags, version, intended audience, feature explanations, preview ownership/source attribution, supported interactions, demo-only boundaries, responsive/accessibility QA evidence, status, review date, reviewer and limitations.

## Release gates
Only publish a demo as approved/released after visual review on mobile and desktop, keyboard/focus review, reduced-motion review, link/form interaction tests, content accuracy review, duplicate detection and a complete limitations statement. Level-5 quality is the publication target; unreviewed combinations remain internal drafts.

## Next build stages
1. Expand high-demand local-business categories and sub-types.
2. Add complete multi-page preview flows.
3. Add editable brand, layout, typography and theme combinations.
4. Add feature playgrounds with deterministic demo data and reset controls.
5. Add versioned catalogue metadata, duplicate detection and quality review.
6. Add a privacy-reviewed enquiry pipeline only after a suitable backend is deployed and configured.
