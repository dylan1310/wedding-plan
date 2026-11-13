# Website Audit Overview — Plan Cưới clone

Date: 2026-11-13 · Scope: `Wedding-plan` (Vite + React 19, client-only, state in localStorage).

## Health summary
- Routes registered: 96 patterns; 115 concrete URLs (incl. 21 landing/category slugs and a 404 URL) were probed at 4 viewports (1920, 1440, 768, 390) = 460 page loads in the first pass. After fixes, 96 URLs × 4 = 384 loads were re-crawled; the 21 landing/category URLs could not be re-crawled (crawler stalled twice, cause not diagnosed).
- Runtime errors: 1 found (React effect cleanup warning on `/hoa`, `/ai`, `/ai-planner`), fixed. Re-check: 0 console/runtime errors.
- Horizontal overflow: 0 pages at any viewport.
- `npm audit --omit=dev`: 0 vulnerabilities. Build: OK, 401 kB JS / 122 kB gzip (single chunk).
- Accessibility (automated heuristics only): landmarks, page titles, icon-button names, several input labels fixed; gaps remain (see Findings).
- No automated test suite exists in the project (no unit/E2E). Manual-scripted CDP crawl is the only verification.

## Production-readiness
**Not production-ready as a commercial product; acceptable as a personal, local-only tool** (stated project goal: personal, non-commercial).
Main reasons: no backend (accounts, invitations/RSVP, community, quotes, mail are local simulations), no tests, AI keys held in browser localStorage, many pages are static/generic placeholder content, 65 of 96 pages lack an `<h1>`.

## Critical findings
None at P0. P1: no persistent backend for features that imply multi-user behaviour (see F-01). Details: `WEBSITE_AUDIT_FINDINGS.md`.

## Caveats
Only Chrome 157 was tested (no Firefox/Safari). Lighthouse was not run. Page "PASS" below means: loads, no runtime error, no overflow, has landmark/title; it does **not** mean business logic was verified end to end. Interactive flows were verified only where listed in the verification report.
