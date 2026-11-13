# Testing Guide

## Setup
```
npm install
npm test                 # all Playwright suites (builds, serves on :4173 itself)
npm run test:smoke       # only the all-routes smoke test
npx playwright test tests/backup.spec.js
npx playwright test tests/journeys.spec.js
npx playwright show-trace test-results/<test>/trace.zip   # after a failure
```
Requires Google Chrome installed (config uses `channel: 'chrome'`, no browser download). Port 4173 must be free (config starts its own `vite preview`; `reuseExistingServer` is false). Each test gets a fresh browser context, so no personal browser/profile or data is touched. Do not point tests at a real logged-in Chrome (port 9222).

## Suites
| File | What |
|---|---|
| `tests/smoke.spec.js` + `tests/routes.js` | Every route (114) × desktop & mobile: renders, no console/page errors, no failed requests, no horizontal overflow, title, exactly one h1, no unnamed controls, no unlabeled inputs |
| `tests/journeys.spec.js` | Navigation, landing, wedding info, guests CRUD, budget, tasks, favourites (+cap regression), notifications, RSVP, invitation pages, category pages, AI settings with **mocked** providers, corrupted storage |
| `tests/backup.spec.js` | Export/import/undo/wipe |

## Conventions
- Isolated data: seed via `localStorage` in the test, never reuse state. The "events" popup is suppressed with `sessionStorage.evt='1'`.
- Failure artifacts: screenshot + trace retained on failure (`test-results/`).
- AI tests intercept provider URLs with `page.route`. They prove the app's request/response handling, **not** that a real provider accepts the key/model.
- Add a new route to `tests/routes.js` and it is covered by smoke automatically.
- Only implemented flows are tested. Features that are stubs (real RSVP links, mail, community, auth) have no passing "success" test on purpose.
