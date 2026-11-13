# Remaining Issues

Status vocabulary: FIXED, VERIFIED, PARTIALLY_FIXED, OPEN, BLOCKED, NOT_APPLICABLE.

| ID | Issue | Status | Why / next step |
|---|---|---|---|
| F-01 | Multi-user features (partner code, RSVP links, quotes, mail, community, auth) are local-only stubs | BLOCKED | Needs product-owner decision, see BACKEND_ARCHITECTURE_DECISION.md. Not relabeled yet (awaiting Option A/B choice) |
| F-10 | 23 touch targets under 44px on mobile | PARTIALLY_FIXED | Checkboxes 24px and some inline links |
| F-11 | /invitation/:id/mobile and /photos render the same view | OPEN | No mobile preview/gallery exists |
| F-12 | Category pages | PARTIALLY_FIXED | Guidance added; there is still no vendor data for those categories |
| F-13 | Blog / landing SEO texts generic | OPEN | Needs real, non-fabricated content from the owner |
| F-14 | Plaintext AI key in localStorage | OPEN (accepted risk) | Private use only; proxy for public |
| F-15 | Default model IDs | BLOCKED | No key to verify. gpt-4o-mini is deprecated per docs (shutdown 2027-01-14); Gemini 2.5 uncertain |
| F-16 | No image downscale/size cap for AI uploads | OPEN | |
| F-17 | `Date` during render (oxlint purity) in Prep/Pages2 | OPEN | Low risk around midnight |
| F-18 | Non-component exports (fast refresh) in More.jsx/Pages3.jsx | OPEN | |
| F-20 | Unused assets/App.css, single JS chunk (127 kB gzip) | OPEN | |
| New | Lint: ~14 warnings (unused `Faq`/`Info` in App.jsx, unused expression in Explore.jsx, purity, fast-refresh) | OPEN | Not errors |
| New | Not tested: Firefox/Safari, screen readers, keyboard-only, Lighthouse, real AI calls | OPEN / BLOCKED | |
| New | Cleanup left for the owner: the debug Chrome on port 9222 (user's logged-in plancuoi.com session) was not started by tests and was never touched; close it yourself when done | NOT_APPLICABLE | |
