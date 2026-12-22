# Website Experience Playground — Requirements & Implementation Notes

## Scope
Additive extension to the BusinessOS Experience Center preview. Preserve the existing 44 visual systems, 12 layouts, Liquid Glass direction, combination routing, live editor, Preview Workbench, Design DNA, Experience Lab and all existing catalogue content.

## Feature register
- [ ] EPG-001 Real Device Simulator — desktop, laptop, tablet, phone and custom CSS viewport widths.
- [ ] EPG-002 Full Website Navigation — page shortcuts and detected internal navigation links.
- [ ] EPG-003 Live Before/After — illustrative basic starter versus selected preview clone.
- [ ] EPG-004 Live Theme Switcher — light, dark, midnight, glass and high contrast.
- [ ] EPG-005 Drag & Drop Builder — reorder, hide/show, duplicate preview sections.
- [ ] EPG-006 Typography Studio — font pairing, scale, line-height and letter-spacing.
- [ ] EPG-007 Advanced Colour Studio — accent/surface colour, surface treatment and contrast estimate.
- [ ] EPG-008 Media Studio — image URL/upload, fit and focal point.
- [ ] EPG-009 Motion Studio — motion/hover settings and reduced-motion preference.
- [ ] EPG-010 Component Studio — button, card and form presentation.
- [ ] EPG-011 Accessibility Checker — local DOM checks for headings, image alt, form labels and control names.
- [ ] EPG-012 SEO Preview — local title, description and search result preview.
- [ ] EPG-013 Performance Lab — browser Resource Timing and preview asset indicators.
- [ ] EPG-014 Website Health Report — local anchors, image load state, form validity and content checks.
- [ ] EPG-015 UX Journey Tester — four-step sample visitor walkthrough.
- [ ] EPG-016 Cross-browser Testing — feature support report for the current browser; no remote browser farm.
- [ ] EPG-017 Design Moodboard — locally saved notes and colours.
- [ ] EPG-018 Version History — up to ten browser-local preview snapshots with restore.
- [ ] EPG-019 Client Review Mode — locally saved comments and review status; no shared approval workflow.
- [ ] EPG-020 Sitemap Visualizer — visual map from current preview page list.
- [ ] EPG-021 Website Specification Generator — downloadable local text specification.

## Boundaries
This is a front-end concept workspace. It does not publish client websites, connect external services, create real bookings/payments, provide Lighthouse/Core Web Vitals scores, execute cross-browser cloud testing, sync comments with clients, or save versions to a server. Browser-local storage may be cleared by the visitor. Performance and accessibility indicators are limited checks, not certification.

## Verification
The repository CI syntax check and unit tests validate integration and feature presence. A manual visual review across all category/combination previews and real devices/browsers remains separate work.
