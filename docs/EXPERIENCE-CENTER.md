# BusinessOS Experience Center

## Purpose
A public-facing showroom for the founder's website development service. It lets prospective customers compare business-specific website directions, understand feature value, inspect visual assets and explore responsive concept previews.

## Current implementation
- Public entry: `experience-center.html`; primary styles/behavior: `assets/experience-center.css`, `assets/experience-center.js`; interactive planning layer: `assets/experience-lab.css`, `assets/experience-lab.js`.
- Forty-three separate business categories (10 original starters plus 33 additions): Restaurant & Cafe; Wedding & Event Decoration; Salon & Beauty Studio; Retail & Boutique Store; Coaching & Training; Photography Studio; Real Estate & Property; Creative & Digital Agency; Home & Local Services; Event Planner & Venue.
- A separate business-category directory, plus broader industry-family filters and search.
- Six distinct visual UI systems: Editorial & Story-led; Luxury & Elegant; Minimal & Modern; Corporate & Trust-led; Bold & Conversion-led; Friendly & Playful.
- Five layout systems per visual style: Split hero; Story stack; Modular grid; Immersive; Classic business. This creates 30 selectable style/layout combinations per category and 1,290 across the 43 categories before the 10 page-architecture presets are applied.
- Each business concept can be previewed in all 30 style/layout combinations. The visual system changes typography, layout treatment, spacing, navigation, cards and CTA treatment, not only colour.
- Category-specific feature catalogue: 12 starter feature options per category, with explanations for purpose, business benefit, customer experience, usage and outcome. Customers can toggle features and add up to ten custom feature ideas to the local preview.
- Customer-side demo editor: five layouts, six visual styles, editable brand colour, three typography directions and local image upload preview. Changes are local to the browser preview and are not published or saved to an account.
- Every preview includes a category-specific About section and sample FAQ assistant with seeded answers. The FAQ assistant is a local sample experience, not live generative AI; a secure, approved AI backend is required for real AI answers.
- Demo price estimator uses clearly marked illustrative sample values (₹8,000 base + ₹650 per selected feature). These are not approved BusinessOS service prices or a binding quote; final rates must be configured by the business owner after scope review.
- “Discuss this design” stores the selected category, features, layout, visual style, brand colour, typography and editable text in a same-origin browser draft, then opens `website-orders.html`.
- Customer request and tracking portal: `website-orders.html`, `assets/website-orders.js`, `assets/website-orders.css`. It requires an authenticated account and a separately hosted API; it creates a tenant-scoped request and displays its verified status timeline.
- Platform team queue is restricted to server-configured `PLATFORM_OPERATOR_EMAILS`; operators can update status and issue a quotation. Customer-submitted data cannot set the quote amount or mark an order paid.
- Razorpay checkout adapter is implemented server-side: order creation uses the server quotation, callback verification checks HMAC and fetches the payment state, and webhook signatures/idempotency are checked. It remains disabled until a legally responsible account holder configures the provider credentials and a hosted API. GitHub Pages alone cannot process payment.
- Four visual asset placements per demo: landing-page hero image, homepage feature image, marketing campaign visual and services/portfolio image. Images are illustrative Unsplash stock photography and must be replaced with approved client-owned/licensed assets before commercial launch.
- Device preview: desktop, tablet and mobile.
- Feature guides explain purpose, business benefit, customer experience, how to use the feature and the practical outcome.
- Sample enquiry validation is local-only. It does not send data or create a real lead.
- Website request CTA opens a GitHub issue draft; the visitor must review and submit it.

## Current scope and truth
There are 43 business concepts, 6 visual systems × 5 layout systems × 10 page architectures = 12,900 selectable directions, and 4 image-placement examples per selected concept. These are design directions, not 300 independently completed client websites. The 25,000+ curated-combination goal is a future target, not a current catalogue count. The Experience Center is a concept editor, not a full production website publishing service.

## Interactive Experience Lab — 21 December 2026\n- Added a separate responsive Experience Lab with 26 selectable browser-side planning tools. It includes guided business discovery (rule-based, not AI), design moodboards, homepage section ordering, sitemap suggestions, typography preview, image gallery, sample cart and booking flows, WhatsApp journey preview, Hindi/English copy preview, theme and motion preview, basic accessibility guidance, performance audit checklist, SEO snippet preview, local lead validation, scripted chat sample, design comparison, local feedback notes, indicative milestones, domain name ideas, hosting needs, maintenance checklist, proposal summary, local favorites and a public-URL inspiration checklist.\n- The lab is intentionally honest about boundaries: no third-party URL fetch or competitor-site audit, no domain availability lookup, no live AI generation, no connected WhatsApp, no live chat service, no performance score, no real booking/payment, no hosted lead submission and no support SLA. Local feedback and favorites remain in the visitor browser.\n- Existing 50-item feature expansion library remains available in the category editor; the Experience Lab complements it with interactive planning tools. The 26 lab tools are not 26 production integrations.\n- Added Experience Lab assets to the service-worker app shell and JavaScript syntax-check command.\n\n## Customer Decision Journey — 21 December 2026\n- Added a ten-part customer decision layer: personalized planning, live completion progress, goal-based recommendations, no-forced-signup exploration, cost-input transparency, scope/design comparison, sample customer journey, clear next steps, local browser save and downloadable text summary.\n- The discovery planner creates a local plan from visitor-entered business category, goal, current online presence, desired features and optional setup/domain/hosting/maintenance figures. It is not submitted to a server and does not create a quote, booking or support ticket.\n- The cost breakdown intentionally uses visitor-entered assumptions rather than fabricated prices.\n- Added conversion assets to the service-worker app shell and JavaScript syntax validation.\n\n## Future combination dimensions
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
- **Implemented in repository, deployment dependent:** authenticated website request creation, tenant-scoped customer order tracking and event history, platform-operator queue/quotation updates, server-side Razorpay order creation, payment signature verification, provider status check and idempotent webhook processing.
- **Not yet live:** hosted API/database, configured platform operator allowlist, merchant payment credentials, real payment capture, production AI FAQ generation, email notifications, file storage for customer-uploaded images, full publishing/hosting workflow, refunds automation, and independent security review.
- Do not present a sample FAQ response as generated by AI, a sample estimate as an offer, or a contact draft as a submitted order.
- Real payment/order processing must be designed around authenticated customer identity, server-side price calculation, payment-provider verification/webhooks, idempotency, tenant-scoped order access, audit history, refunds/cancellations and appropriate legal/account ownership. No payment credentials or secrets belong in frontend code.


## Website request, order tracking and payments
- Customer request endpoint: `POST /api/v1/organizations/:organizationId/website-orders`.
- Customer order list/detail: `GET /api/v1/organizations/:organizationId/website-orders` and `GET .../website-orders/:id`.
- Platform team queue and quotation/status updates: `GET /api/v1/platform/website-orders`, `PATCH /api/v1/platform/website-orders/:id`; requires the authenticated user's email to be present in server-only `PLATFORM_OPERATOR_EMAILS`.
- Checkout creates a provider order only from the server-stored quotation; the client cannot choose the payable amount. Payment confirmation checks the provider signature and captured payment state; the webhook checks the raw-body signature and provider event ID for duplicate delivery.
- Required server variables: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`. Keep all values in the hosting provider's secret store, never in frontend code or Git. Leave them blank to keep payment disabled.
- A responsible adult/business account holder must own and approve any merchant account, provider terms, financial account and live payment activation. No account has been created or payment provider activated by this repository change.
- This code has not yet been deployed to a hosted API/database or tested with real provider credentials. Test mode, live mode, refunds, settlement reconciliation, notification delivery, and legal/business policies still require supervised setup and verification.


## Experience Center expansion — 21 December 2026
- The current catalogue now exposes **3,000 selectable design directions**: 10 starter categories × 6 visual styles × 5 layout systems × 10 page architectures. These are combinations in a configurable concept preview, not 3,000 separately built or production-ready websites.
- Ten page-architecture presets: conversion landing, editorial story, visual portfolio, product catalogue, booking journey, trust & credibility, community hub, campaign microsite, service-led website and one-page experience. The chosen architecture is stored with the local customer draft.
- A 50-item capability expansion library lets visitors add optional feature ideas to a category concept. Added capabilities become part of the local preview and draft; each still needs scope definition, secure backend/integration work and testing before a production promise can be made.
- Category cards now use industry-relevant remote Unsplash image URLs as illustrative photography. The image placements remain demo assets; review image-specific rights for recognizable people, logos, artwork and property before commercial client publication. Do not present these as client-owned or exclusive assets.
- Motion improvements include image-led card previews, hover depth, subtle scroll reveal and a customer-controlled motion-off switch. Reduced-motion system preferences are respected.
- The existing local-only boundaries remain: image uploads are browser previews, estimates are illustrative, FAQ answers are seeded samples, and the customer request portal still needs the separate hosted API/database for end-to-end order workflows.
- A known duplication issue was corrected: category feature enrichment now runs once at initialization instead of being repeated whenever a category is selected.

## Expanded capability library (50 ideas)
WhatsApp click-to-chat; lead capture & CRM sync; smart contact routing; callback scheduler; multi-step enquiry form; quote calculator; appointment calendar; booking deposit workflow; customer account area; order status tracking; product filters & sorting; wishlist & saved items; shopping cart; secure checkout integration; inventory availability badges; coupon & offer manager; gift cards & vouchers; loyalty & rewards programme; reviews & testimonials manager; before-and-after gallery; portfolio case studies; video showcase section; image lightbox & gallery; team member profiles; service area coverage map; store locator; Google Maps directions; opening hours & holiday notice; multi-language content; Hindi & English switch; SEO metadata editor; local business schema; blog & article manager; newsletter signup; social media feed; campaign landing pages; popup announcement manager; accessibility controls; high-contrast mode; cookie consent preferences; privacy policy & terms pages; downloadable brochure/menu; FAQ knowledge base; live chat integration; email notification workflow; analytics dashboard integration; performance & image optimization; backup & restore plan; custom domain connection; multi-branch location pages.


## Industry directory and Support / Terms expansion — 21 December 2026
- Expanded the starter industry directory from 10 to **43 categories** (33 new): Bakery & Patisserie; Grocery & Supermarket; Medical Clinic; Dental Clinic; Fitness & Gym; Yoga & Wellness; Travel Agency; Hotel & Resort; Automotive Dealership; Auto Service & Repair; Construction Contractor; Architecture Studio; Interior Design Studio; Legal Consultancy; Accounting & Tax Services; NGO & Non-profit; Pet Care & Veterinary; Agriculture & Farm; Logistics & Courier; Manufacturing & Industrial; Coworking Space; SaaS & Technology; Music & Performing Arts; Childcare & Daycare; School & Education; Jewellery Store; Furniture & Home Decor; Cleaning Services; Plumbing & Electrical; Florist & Flower Studio; Catering Services; E-commerce Brand; Financial Advisory.
- Each category receives its own concept content, three top feature guides, add-on capability set, seeded FAQ answers and four remote illustrative Unsplash image placements. Preview feature cards now show supporting imagery. Category/style/layout/page-architecture math is 43 × 6 × 5 × 10 = **12,900 selectable design directions**.
- The 12,900 figure is a calculated selection space, not a count of separately built or production-ready sites. Live forms, booking, checkout, CRM, customer accounts, payments and other integrations remain dependent on separate implementation and services.
- Added a Support hub to the public landing page and Experience Center. It routes users to existing FAQs, the website request portal, terms/domain guidance and public GitHub feedback. A staffed support ticket inbox and response SLA are not live; the page says so explicitly.
- Added `terms.html` as a detailed **draft** covering scope, domain registration/ownership/renewal/transfer, hosting, third-party services, customer content, licensing, payments, revisions, delivery, maintenance, privacy, cancellation/refunds, security, liability, termination and complaints. It includes placeholders for legal entity, address, support/grievance contact, tax status and jurisdiction. It must not be treated as a final customer contract until a responsible adult/business owner verifies the business details and a qualified Indian legal professional reviews it.
- Domain policy is designed around customer registrant ownership and transparent registrar/renewal charges. Registrar and registry rules control expiry, redemption and transfer locks; BusinessOS does not promise a grace period or domain recovery.
- External photos are illustrative demo imagery only, not exclusive client assets. Unsplash's licence allows many commercial uses but does not grant rights to trademarks, recognisable people or depicted artwork, and restricts compiling images to build a competing image service. Use the images only as incidental website-demo placeholders and replace them with customer-approved/licensed assets for production.
- The API/database and merchant payment limitations recorded above are unchanged. Static GitHub Pages deployment does not activate customer order processing, ticketing or payments.


## Enterprise showroom redesign — 21 December 2026
- Added a new visual layer without replacing the existing Experience Center rendering logic. It refines the header, navigation, hero, category directory, concept cards, preview workspace, visual style library, Experience Lab, decision planner, support cards and footer.
- Added scroll progress, active-section navigation, progressive reveals, card/photo hover depth, hero entrance and a motion preference control. The controller honours `prefers-reduced-motion` and the visitor's motion-off choice.
- The redesign retains the 43-category catalogue, 6 visual styles, 5 layouts, 10 page architectures, 50-item capability library, 26 local planning tools, customer discovery planner and support/terms links.
- The 12,900 figure remains a calculated count of selectable design directions (43 × 6 × 5 × 10), not a count of separately built websites.
- The UI is an original BusinessOS design informed by enterprise website patterns; it does not copy Salesforce source, brand assets or claim pixel-perfect reproduction of Salesforce motion.
- All visual states require manual verification across current mobile and desktop browsers after deployment; CI success alone is not visual QA.


## Dedicated Experience Lab workspace — 21 December 2026
- Added `experience-lab.html` as a dedicated, responsive destination linked from the Experience Center's 26-tool section.
- Added searchable tool directory and category filters across the eight planning areas, plus individual tool cards with category and icon cues.
- Each selected tool now has a detailed guide describing its purpose, what to enter, expected output and explicit limitations, alongside its existing interactive browser-side controls.
- Existing 26 tool behaviours remain in `assets/experience-lab.js`; the new page presentation and guide layer are in `assets/experience-lab-page.js` and `assets/experience-lab-page.css`.
- Tool outputs remain concept previews/local browser interactions. No new live AI, third-party integrations, domain checks, server-side saves, booking, payments or support service is implied.


## Special Features experience — 21 December 2026
- Added a dedicated **Special Features** destination at `special-features.html`, linked directly from the Experience Center navigation and a colourful feature-discovery banner.
- The catalogue contains **95 feature concepts across 10 collections**: Business Worlds; Website & Design Studio; Customer & Growth; Finance & Commerce; Team & Operations; AI & Automation; Mobile & Customer Experience; Governance & Enterprise; Learning & Conversion; Design, Content & Productivity.
- Each feature has a dedicated dynamic detail workspace with Overview, Workflow, Configuration and Readiness guides; purpose, benefit, experience type, capabilities, example, outputs, settings, dependencies and limitations are explained.
- Each detail workspace includes editable sample scenario/role/mode fields, a local concept-run action, reset, related capabilities and local save/favorite behavior. It does not call external services or mutate real business records.
- Added responsive, multi-accent styling (blue, violet, teal, pink and orange families), searchable cards, collection filters, alphabetical sorting and reduced-motion support.
- Added the page and assets to the service-worker shell. The new catalogue remains an experience/discovery layer; feature cards are not claims of production implementation. Production readiness requires approved requirements, secure backend/integration work where applicable, permissions, tests, accessibility and release verification.
