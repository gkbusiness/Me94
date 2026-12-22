# Website Experience Playground — Requirements & Implementation Notes

## Scope
Additive extension to the BusinessOS Experience Center preview. Preserve the existing 44 visual systems, 12 layouts, Liquid Glass direction, combination routing, live editor, Preview Workbench, Design DNA, Experience Lab and all existing catalogue content.

## Feature register
- [x] EPG-001 Real Device Simulator — desktop, laptop, tablet, phone and custom CSS viewport widths.
- [x] EPG-002 Full Website Navigation — page shortcuts and detected internal navigation links.
- [x] EPG-003 Live Before/After — illustrative basic starter versus selected preview clone.
- [x] EPG-004 Live Theme Switcher — light, dark, midnight, glass and high contrast.
- [x] EPG-005 Drag & Drop Builder — reorder, hide/show, duplicate preview sections.
- [x] EPG-006 Typography Studio — font pairing, scale, line-height and letter-spacing.
- [x] EPG-007 Advanced Colour Studio — accent/surface colour, surface treatment and contrast estimate.
- [x] EPG-008 Media Studio — image URL/upload, fit and focal point.
- [x] EPG-009 Motion Studio — motion/hover settings and reduced-motion preference.
- [x] EPG-010 Component Studio — button, card and form presentation.
- [x] EPG-011 Accessibility Checker — local DOM checks for headings, image alt, form labels and control names.
- [x] EPG-012 SEO Preview — local title, description and search result preview.
- [x] EPG-013 Performance Lab — browser Resource Timing and preview asset indicators.
- [x] EPG-014 Website Health Report — local anchors, image load state, form validity and content checks.
- [x] EPG-015 UX Journey Tester — four-step sample visitor walkthrough.
- [x] EPG-016 Cross-browser Testing — feature support report for the current browser; no remote browser farm.
- [x] EPG-017 Design Moodboard — locally saved notes and colours.
- [x] EPG-018 Version History — up to five browser-local preview snapshots with restore.
- [x] EPG-019 Client Review Mode — locally saved comments and review status; no shared approval workflow.
- [x] EPG-020 Sitemap Visualizer — visual map from current preview page list.
- [x] EPG-021 Website Specification Generator — downloadable local text specification.

## Boundaries
This is a front-end concept workspace. It does not publish client websites, connect external services, create real bookings/payments, provide Lighthouse/Core Web Vitals scores, execute cross-browser cloud testing, sync comments with clients, or save versions to a server. Browser-local storage may be cleared by the visitor. Performance and accessibility indicators are limited checks, not certification.

## Verification
The repository CI syntax check and unit tests validate integration and feature presence. A manual visual review across all category/combination previews and real devices/browsers remains separate work.


## Follow-up behavior verification
- Design DNA can apply the category-based recommendation, restore the originally selected combination, export JSON, and save/load a local DNA profile.
- Playground preview reset uses the current combination baseline; saved versions can be restored and compared side by side.
- Review notes are anchored to the current sample page and section in this browser.
- Exported editor HTML links to the published live-studio stylesheet; it is a styled snapshot of the current page, not a production website bundle.


## Editor persistence
- The standalone editor now exposes Load saved draft beside Save draft.
- Drafts restore the editor's saved content, design, palette, typography, section visibility and image URL in this browser.
- Large uploaded image data is excluded from the saved draft when it exceeds the local storage safety threshold; the editor explains this.
