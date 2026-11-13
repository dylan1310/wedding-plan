# Audit Findings

Legend — Status: FIXED (verified by re-crawl), OPEN, BLOCKED. Evidence = CDP crawl (Chrome 157, 4 viewports) unless stated. "Confirmed" = observed; "Risk" = reasoned from code, not reproduced.

| ID | Route | Category | Pri | Status | Finding |
|---|---|---|---|---|---|
| F-01 | community, invitations/RSVP, quote, mail, referral, auth, business, couple-vote/diary | MISSING_FEATURE | P1 | BLOCKED | No backend. Features implying multiple users (RSVP links, partner invite code, community, vendor quotes, mail) only write to this browser's localStorage. Needs product decision (stay single-user, or add backend). Confirmed from `store.jsx`; invite code is a random string never validated. |
| F-02 | /hoa /ai /ai-planner | BUG | P2 | FIXED | React warning "must not return anything besides a function" on mount: `useEffect(() => end.current?.scrollIntoView(...))` returned a value. Cause confirmed (console error on 12/460 loads). Fix: braces. Re-crawl: 0 console/runtime errors. |
| F-03 | all | ACCESSIBILITY | P2 | FIXED | No `<main>` landmark (0/96 pages); fixed (96/96). |
| F-04 | all | ACCESSIBILITY | P3 | FIXED | Single `<title>` for every page. Now derives from first heading (59 distinct titles on 96 URLs; remainder share headings). |
| F-05 | header | ACCESSIBILITY / BUG | P2 | FIXED | Bell button had no action and no name; heart linked to `/explore?fav=1`. Now links `/notifications` and `/favorites`, both with aria-labels. Search input labelled. |
| F-06 | /explore /studios /venues /vendors/* | ACCESSIBILITY | P2 | FIXED | 18 icon-only favourite buttons per page without name/state. Added aria-label + aria-pressed. |
| F-07 | /budget /guests | ACCESSIBILITY | P3 | FIXED | Table inputs lacked labels. Labelled. |
| F-08 | many | ACCESSIBILITY | P3 | OPEN | After fixes, remaining unlabeled inputs/controls (see verification report counts), e.g. /couple-vote, /vote, /prep, /guests. |
| F-09 | 58 of 96 pages | ACCESSIBILITY | P3 | OPEN | Page title is an `<h3>`/`<h2>`, no `<h1>`. Fix: promote the first heading per page; low risk but touches ~25 components. |
| F-10 | mobile 390px | UX_ISSUE | P3 | OPEN | Many pages have 6–11 interactive targets smaller than 32px (below WCAG 2.2 AA 24px minimum is NOT violated; below the 44px recommended). Pills/chips/icon buttons need padding on touch screens. |
| F-11 | /invitation/:id/mobile, /photos | INCOMPLETE | P3 | OPEN | Both routes render the same `InvitationView` as the main view; no mobile preview or photo gallery exists. |
| F-12 | /explore, categories (hanbok, suit, jewelry, honeymoon, appliances, …) | INCOMPLETE | P2 | OPEN | Category pages show "Danh sách đang được cập nhật" placeholder; vendor data is a small static list in `data.js`. |
| F-13 | /blog, landing SEO pages, /help/:id | INCOMPLETE | P3 | OPEN | Generic placeholder article text (not the real site's content). |
| F-14 | /ai-studio/*, /hoa | SECURITY | P2 | OPEN (accepted risk) | AI API keys stored in plaintext localStorage and sent to openai/google/anthropic directly from the browser (Anthropic needs the direct-browser-access header). Any XSS or browser extension could read them. Mitigations present: no `dangerouslySetInnerHTML`/`eval` anywhere (grep), keys never sent to other hosts. Acceptable for a personal local tool; do not deploy publicly with shared keys. |
| F-15 | /ai-studio/* | BUG (risk) | P3 | OPEN | Default model IDs (`claude-haiku-5-5`, `gemini-2.5-flash`, `gemini-2.5-flash-image`, `gpt-4o-mini`) are unverified against live APIs (no keys available to test). Failure surfaces as an error message; user can override model in Settings. |
| F-16 | /ai-studio/* | UX_ISSUE | P3 | OPEN | File input accepts any image size; large photos are base64-encoded in memory with no size cap or downscale; may hit provider limits. |
| F-17 | /prep, /points | TECH_DEBT | P3 | OPEN | oxlint `react/purity`: `Date` used during render (daily check-in / today). Stable within a day; real risk only around midnight. |
| F-18 | More.jsx, Pages3.jsx | TECH_DEBT | P3 | OPEN | Components files export non-components (`TITLES`, `LANDINGS`) → fast-refresh warning. |
| F-19 | project | TECH_DEBT | P2 | OPEN | No unit or E2E tests; crawl script lives in scratchpad, not the repo. |
| F-20 | project | TECH_DEBT | P3 | OPEN | Unused leftovers: `src/assets/*`, `src/App.css`. Single 401 kB JS chunk (122 kB gzip) with no route-level code splitting. |
| F-21 | Store / forms | UX_ISSUE | P3 | OPEN | Data is overwritten silently; no unsaved-changes prompt, no export/import of the localStorage data (data loss if the browser clears storage). |
| F-22 | /me "Xóa dữ liệu" | UX_ISSUE | P3 | OPEN | Uses `window.confirm` and `localStorage.clear()`, which also deletes AI keys and unrelated keys for the same origin. |
| F-23 | all | SECURITY (checked) | — | PASS | `npm audit --omit=dev`: 0 vulnerabilities. No `innerHTML`/`dangerouslySetInnerHTML`/`eval`. |
| F-24 | Heart/premium | ENHANCEMENT (done) | — | DONE | `/premium` route and every Heart/credit gating removed per request; everything is available by default. |

## Not tested (explicit gaps)
- Firefox/Safari; Lighthouse; real AI API calls (no keys); screen readers; keyboard-only walk-through; backend failure modes (no backend).
- Form validation was reviewed in code only for budget/guest inputs, not exhaustively exercised.

## Status addendum (2026-11-13) — original findings above are unchanged
F-02 VERIFIED · F-03 VERIFIED · F-04 VERIFIED · F-05 VERIFIED · F-06 FIXED · F-07 FIXED · F-08 VERIFIED (0 on 114 routes) · F-09 VERIFIED (1 h1 on 114 routes) · F-10 PARTIALLY_FIXED (670 → 23) · F-11 OPEN · F-12 PARTIALLY_FIXED · F-13 OPEN · F-14 OPEN (accepted) · F-15 BLOCKED · F-16 OPEN · F-17 OPEN · F-18 OPEN · F-19 FIXED (264 tests) · F-20 OPEN · F-21 FIXED · F-22 FIXED · F-23 PASS · F-24 DONE · F-01 BLOCKED (see BACKEND_ARCHITECTURE_DECISION.md).
New: mobile overflow FIXED; favourites capped at 3 FIXED.
See WEBSITE_REMAINING_ISSUES.md.
