# Verification Report

## Changes made (audit-driven)
| Finding | File | Change |
|---|---|---|
| F-02 | `src/pages/AskHoa.jsx` | scroll effect no longer returns a value |
| F-03/F-04/F-05 | `src/App.jsx` | `<main>` landmark; per-route `document.title` from first heading; nav `aria-label`s; search labelled; bell → `/notifications`, heart → `/favorites` |
| F-06 | `src/pages/Explore.jsx` | favourite button `aria-label` + `aria-pressed` |
| F-07 | `src/pages/Tools.jsx` | labels on budget spent inputs, guest name input, guest confirm checkbox |
| tidy | `src/pages/Pages2.jsx` | removed unused `fmt` import |
| F-24 (user request) | `Pages2.jsx`, `Me.jsx`, `App.jsx` | `/premium` route and all Heart wording removed |
| new | `src/ai.js`, Settings "Kết nối AI", AI Studio, Hỏi Hoa | direct OpenAI/Gemini/Claude calls with the user's own key |
| tooling | `scripts/audit-crawl.mjs` | the CDP crawler used here, kept in repo (needs Chrome on port 9222 and dev server on 5173; usage: `node scripts/audit-crawl.mjs <dir containing routes.txt>`) |

## Tests executed and results
| Check | Result | Evidence |
|---|---|---|
| `vite build` | PASS | 401 kB JS / 122 kB gzip, 0 errors |
| `oxlint` | 1 warning left (F-18), was 5 | tool output |
| `npm audit --omit=dev` | PASS, 0 vulns | tool output |
| Crawl, 115 URLs × 4 viewports (pre-fix) | 12 console errors (all F-02), 0 overflow | `audit.json` (scratchpad) |
| Crawl, 96 URLs × 4 viewports (post-fix) | **0 console/runtime errors, 0 horizontal overflow, 96/96 `<main>`, 59 distinct titles** | re-crawl |
| Unnamed controls / unlabeled inputs (laptop, 96 URLs) | 310 → 80 and 144 → 29 at the last full crawl. Explore (18/page) and Tools labels were fixed **after** that crawl and were **not re-crawled**, so the true remaining count is lower but unmeasured. | |
| Touch targets <32px on mobile | 670 occurrences across 96 pages, unchanged (F-10) | |

## Not verified / known limitations
- Post-fix crawl of the 21 category/landing URLs: the crawler stalled twice (Chrome navigation never completed; cause not diagnosed — could be the crawler, Chrome throttling, or a page). Pre-fix crawl of those URLs was clean. **Treat as unverified after fixes**; spot-check manually.
- AI features: code builds and renders, the not-connected path was crawled; calls to OpenAI/Gemini/Anthropic were **never executed** (no keys). Model IDs unverified.
- Interactive flows (add guest, edit budget, check-in, quote request, etc.) were not exercised by automated tests; only page render was.
- Chrome only; no Lighthouse; no keyboard/screen-reader pass.
- No regression tests added (F-19 open); the crawler script is a smoke check, not a test suite.

## Outstanding risks
F-01 (no backend), F-14 (keys in localStorage), F-19 (no tests), F-21 (no backup of local data). See Findings and Roadmap.
