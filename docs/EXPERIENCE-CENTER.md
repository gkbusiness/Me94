# BusinessOS Experience Center

## Purpose
A public-facing showroom for the founder's website development service. It lets prospective customers compare business-specific website directions, understand feature value, inspect visual assets and explore responsive concept previews.

## Current implementation
- Public entry: `experience-center.html`; styles and behavior: `assets/experience-center.css`, `assets/experience-center.js`.
- Ten separate starter business categories: Restaurant & Cafe; Wedding & Event Decoration; Salon & Beauty Studio; Retail & Boutique Store; Coaching & Training; Photography Studio; Real Estate & Property; Creative & Digital Agency; Home & Local Services; Event Planner & Venue.
- A separate business-category directory, plus broader industry-family filters and search.
- Six distinct visual UI systems: Editorial & Story-led; Luxury & Elegant; Minimal & Modern; Corporate & Trust-led; Bold & Conversion-led; Friendly & Playful.
- Five layout systems per visual style: Split hero; Story stack; Modular grid; Immersive; Classic business. This creates 30 selectable style/layout combinations per category and 300 across the ten starter categories.
- Each business concept can be previewed in all 30 style/layout combinations. The visual system changes typography, layout treatment, spacing, navigation, cards and CTA treatment, not only colour.
- Category-specific feature catalogue: 12 starter feature options per category, with explanations for purpose, business benefit, customer experience, usage and outcome. Customers can toggle features and add up to ten custom feature ideas to the local preview.
- Customer-side demo editor: five layouts, six visual styles, editable brand colour, three typography directions and local image upload preview. Changes are local to the browser preview and are not published or saved to an account.
- Every preview includes a category-specific About section and sample FAQ assistant with seeded answers. The FAQ assistant is a local sample experience, not live generative AI; a secure, approved AI backend is required for real AI answers.
- Demo price estimator uses clearly marked illustrative sample values (₹8,000 base + ₹650 per selected feature). These are not approved BusinessOS service prices or a binding quote; final rates must be configured by the business owner after scope review.
- Contact action creates a prefilled GitHub enquiry draft. No payment is collected, no customer order is created, and no order status is stored or tracked in this static Experience Center.
- Four visual asset placements per demo: landing-page hero image, homepage feature image, marketing campaign visual and services/portfolio image. Images are illustrative Unsplash stock photography and must be replaced with approved client-owned/licensed assets before commercial launch.
- Device preview: desktop, tablet and mobile.
- Feature guides explain purpose, business benefit, customer experience, how to use the feature and the practical outcome.
- Sample enquiry validation is local-only. It does not send data or create a real lead.
- Website request CTA opens a GitHub issue draft; the visitor must review and submit it.

## Current scope and truth
There are 10 starter business concepts, 6 visual systems and 4 image-placement examples per selected concept. These are design directions, not 240 independently completed client websites. The 25,000+ curated-combination goal is a future target, not a current catalogue count. The previews are not finished production sites, live booking systems, payment flows, production stores or connected CRMs.

## Future combination dimensions
Industry and sub-type; business model and customer journey; page architecture; layout and component composition; brand palette and typography; motion and interaction; photography and creative direction; feature/integration requirements; language and region; accessibility; device behavior; implementation plan and limitations.

## Required metadata per future combination
Stable ID, industry, sub-type, style-system ID, layout ID, asset direction, tags, version, audience, feature explanations, asset ownership/source, interaction scope, demo boundaries, responsive/accessibility QA, status, review date, reviewer and limitations.

## Release gates
Before a combination is marked TESTED/APPROVED/RELEASED: visual review on mobile and desktop; keyboard/focus review; reduced-motion review; link/form tests; asset licensing/attribution check; content accuracy; duplicate detection; and clear limitations. Do not publish target counts as achieved counts.

## Next stages
1. Expand industry sub-types and regional business categories.
2. Build separate complete multi-page flows for each design system.
3. Add richer page-template library: landing, home, about, services, product, portfolio, pricing, blog, contact and legal pages.
4. Add editable brand, typography, colour, layout, image and component combinations.
5. Add deterministic feature playgrounds and reset controls.
6. Add catalogue metadata, duplicate detection, review and release workflow.
7. Add a privacy-reviewed enquiry pipeline only after a suitable backend is deployed.


## Explicit implementation boundaries (21 December 2026)
- **DEMO implemented:** customer-side preview editing, category-specific feature selection, custom feature ideas, local colour/type/layout changes, local image preview, category About copy, seeded FAQ answers and illustrative price estimate.
- **Not implemented:** persistent customer accounts or saved configurations, live AI FAQ generation, production enquiry intake, online payment checkout, verified payment webhooks, customer order records/status portal, and admin fulfilment workflow.
- Do not present a sample FAQ response as generated by AI, a sample estimate as an offer, or a contact draft as a submitted order.
- Real payment/order processing must be designed around authenticated customer identity, server-side price calculation, payment-provider verification/webhooks, idempotency, tenant-scoped order access, audit history, refunds/cancellations and appropriate legal/account ownership. No payment credentials or secrets belong in frontend code.
