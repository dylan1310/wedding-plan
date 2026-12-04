# Personalization — Final QA Report (Phase 2.5)

Date: 2026-11-18. Scope: the Phase 2.5 personalization work described in `docs/PERSONALIZATION_IMPLEMENTATION_REPORT.md`. The work is uncommitted: nothing was committed, staged or pushed.

This report covers personalization only. It does **not** declare the MVP ready for release; see `docs/MVP_RELEASE_READINESS.md`.

## 1. Verification on the final tree (web build)

| Check | Command | Result |
|---|---|---|
| Unit | `npm run test:unit` | 100 tests, 100 pass, 0 fail |
| Playwright (full) | `npx playwright test` | 336 passed, 0 failed (about 1.2 min) |
| Lint | `npm run lint` | 0 errors, 12 warnings (same as baseline) |
| Build | `npm run build` | OK |
| Capacitor | `npx cap copy` | OK |
| Responsive scan | Script over 8 routes × 4 widths (320, 390, 820, 1440 px) | 32 screens, 0 horizontal overflow, 0 touch targets under 44 px on touch viewports |
| Page title | Browser check of `/schedule` | "Lịch hẹn – Plan Cưới" |

New Playwright coverage for this phase is in `tests/personalization-final.spec.js`:
- guest group labels render as Nhóm 1 / Nhóm 2 / Chung while stored values stay "Nhà trai" / "Nhà gái" / "Chung" through add, filter, edit, export and import (backup v1 unchanged);
- the profile card shows the couple, has no placeholder name or invented figures, and fits at 375, 820 and 1280 px;
- 8 routes render no emoji glyphs; Explore uses SVG icons hidden from screen readers.

No existing test was weakened or deleted. Test edits only followed copy changes the brief asked for.

## 2. Device verification (kept separate)

| Check | Result |
|---|---|
| iOS Simulator (iPhone 17) XCUITest | 7 passed: launch, tab navigation, task completion persists, sticky header, main-tab capture, guest RSVP persists, portrait lock |
| iOS Simulator, failures | 3 failed: NamePersistsAfterRestart, NamePersistsAfterBackgroundWithoutWait, InfoDraftSurvivesNavigation. Cause: `ios/App/AppUITests/AppUITests.swift:86,95` look for the old placeholder "Tên của anh chị"; the app now shows "Tên của hai bạn". The file is owned by the iOS session and was not edited here. |
| iOS Simulator, flaky run | The first run had 3 extra failures caused by a Simulator system process crash (`AppIntentsLiveEntityService`). RSVP and portrait passed on rerun. |
| iOS Simulator bundle | Both runs used a web bundle built before the final two copy edits (#51 and #24). These edits are text only and are covered by Playwright on the final tree. |
| iOS screenshots | Vietnamese diacritics correct; New York serif headings; content clears the status bar and tab bar |
| Splash without black flash | NOT VERIFIED |
| Native keyboard behaviour | NOT VERIFIED |
| Physical iPhone | NOT VERIFIED |

## 3. Independent QA

Agent: `task-verifier`, read-only, did not accept the implementer's claims as evidence.

**First pass: REWORK (minor).** Acceptance criteria 1–5 and 7–11 passed. AC6 (89-item copy audit) was PARTIAL:
- #51 (Prep "no date" copy) was not done → fixed in `src/pages/Prep.jsx`.
- #64 and #88 were marked PASS but were only partly done → changed to PARTIAL with reasons.
- #25 and #76 had vague notes → now quote the new wording.
- #1, #2, #7, #36, #59 and #66 cited imprecise evidence → now cite exact lines.
- The implementation report pointed to a readiness section that did not exist yet → section appended.
- The backup PII and draft-on-import notes were missing → added to §7 of the implementation report.

The verifier ran unit (100/100), lint (0 errors / 12 warnings), build (OK) and full Playwright (336/336) on the pre-fix tree.

**Recheck: PASS** for the Phase 2.5 web scope. The verifier recounted the 89-item table (72 PASS · 6 PARTIAL · 0 FAIL · 11 N/A), checked the corrected rows against the source, and reran unit (100/100) and the three affected specs (`tasks`, `personalization-final`, `personalization`: 44 passed). After the rework, the implementer reran full Playwright (336/336), lint and build on the final tree.

## 4. Open items

**Code**
- 8 UX checklist items are deferred (H-5, M-4, M-5, P-3, P-4, P-5, N-1, A-1). N-1 (diary draft recovery) is P0 data safety.
- The 89-item audit has 6 PARTIAL rows (#11, 64, 69, 70, 73, 88).
- Backups still export `pc-partner`, `pc-email`, `pc-phone` and `pc-ref`; AI keys are excluded. This is identical to HEAD and was not changed in this phase. It conflicts with the owner expectation that backups drop personal data, so the owner needs to decide.
- Importing a backup clears an unsaved info draft. This is an owner decision from 2026-11-14, documented by another session; the owner should confirm it.

**iOS Simulator**
- Update the placeholder locator in `AppUITests.swift:86,95` (iOS session), then rerun the three tests on a fresh bundle.

**Physical device**
- Nothing in this phase was verified on a real iPhone.

**Distribution**
- Unchanged; see `docs/MVP_RELEASE_READINESS.md`.
