# Audit Re-verification Report

Method: Playwright 1.65 with the system Chrome, a fresh isolated browser context per test (no shared profile, no cookies, no CDP attach to any user session). Server: `vite preview` of the production build. Routes: 114 (`tests/routes.js`) at 1440×900 and 390×844 = 228 route checks.

## 1. The 21 pages that "hung" in audit #1
- Audit #1's CDP re-crawl (attached to a shared debug Chrome) did not finish twice (unsettled top-level await). Root cause was **not proven**.
- Re-test: all category/landing routes (hanbok, suit, jewelry, honeymoon, appliances, honeymoon-gifts, invitation-venues, influencers, store, the SEO landings, `/i/*`, `/i2/*`) load, render `<main>`, and pass every smoke check in an isolated context on both viewports. **No page hangs.**
- Conclusion: **VERIFIED not reproducible**. Most likely cause was the crawler method (single shared Chrome session / unresolved awaits), a hypothesis only. The old crawler `scripts/audit-crawl.mjs` is retained but should not be pointed at a personal Chrome session.

## 2. Console fixes on /hoa, /ai, /ai-planner (F-02)
Smoke asserts zero `pageerror`, zero `console.error`, zero failed requests on each route. `/hoa`, `/ai`, `/ai-planner` pass on both viewports. **VERIFIED.**

## 3. Missing H1 (F-09)
Smoke asserts exactly one `main h1` on every route. Result: 114/114 pass (previously 58 pages without H1). Headings are visible and meaningful (`Back`/`Crumb` titles, `.ptitle`, card titles). **VERIFIED.**

## 4. Unnamed controls / unlabeled inputs (F-08)
Smoke asserts every visible button/link has an accessible name and every visible input/select/textarea has a label or aria-label. 114/114 pass on both viewports. **VERIFIED** for this heuristic. Not covered: screen-reader testing, keyboard-only walkthrough, colour contrast.

## 5. Other things the re-run found
| Finding | Status |
|---|---|
| Mobile horizontal overflow (top bar 549px at 390px) missed by the earlier CDP crawl | FIXED, verified on 114 routes |
| Grid pages with inline multi-column styles overflowed on mobile (/thiep-cuoi, /invitation/*, /gallery) | FIXED |
| Favorites capped at 3 (`tog` sliced every list) — found while linting | FIXED, regression test added |

## 6. Honest limits
- Chrome only (no Firefox/Safari). No Lighthouse run. No screen reader or keyboard-only pass.
- Page titles are checked by regex (`Plan Cưới`), not for uniqueness.
