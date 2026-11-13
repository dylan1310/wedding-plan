# Automated Test Report

Run: `npx playwright test` (Chrome, headless, isolated contexts) against the production build. Result: **264 passed, 0 failed, 0 skipped, 0 flaky** (3.3 min).

| Suite | Tests | Passed | Failed |
|---|---|---|---|
| smoke desktop (114 routes) | 114 | 114 | 0 |
| smoke mobile (114 routes) | 114 | 114 | 0 |
| backup | 11 | 11 | 0 |
| journeys | 25 | 25 | 0 |
| **Total** | **264** | **264** | **0** |

## Failure history during this work (not hidden)
- First smoke run: 136 failures (mobile overflow ×114, h1, unnamed controls, unlabeled inputs) → app fixed, not tests loosened.
- Second run: 7 mobile overflow failures (inline grids) → CSS fixed.
- Backup spec first run: 8/11 failed because the events popup intercepted clicks → test setup fixed (suppress popup); app unchanged.
- Journey spec first run: 3 failures (selector ambiguity ×2, sidebar role) → selectors corrected; no app change.
- Category smoke: 16 failures after the CatPage rewrite dropped the h1 → app fixed.
- Journey regression test exposed no failure of the favourites cap only because the cap was fixed first (found by lint); test guards it.

## Not covered
Real AI provider calls (BLOCKED, no key), Firefox/WebKit, visual regression, screen readers, keyboard-only, load/performance, real multi-user flows (no backend).
