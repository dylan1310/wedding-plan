# App Completion Report — Wedding Plan

Date: 2026-11-14 · Branch `master` · HEAD `75d1d37` (nothing committed, pushed, deployed or uploaded)
Scope: Mission "Wedding Plan — Completion & Release Readiness", Phases 1–7.

Status words: **PASS** (ran, met the bar) · **PARTIAL** (ran, part of the bar met or part not testable here) · **NOT VERIFIED** (not run / cannot be observed here) · **FAIL** (ran, did not meet the bar).

---

## A. Executive summary

**Overall: PARTIAL** — every automated web and Simulator gate that can run on this Mac was run and is reported below with its exit code. What stays open needs a real iPhone/iPad or a person watching the screen (haptics felt, black flash on cold launch, on-device keyboard, iPad rotation on hardware). Exact steps are in section H.

| Area | Result |
|---|---|
| Wedding-info draft + explicit Lưu (approved decision) | PASS (web unit + Playwright + XCUITest) |
| Core workflows (tasks, guests, budget, quotes, schedule, backup, wipe) | PASS on web (Playwright); iOS covered for name, draft, task, guest RSVP, export, keychain, wipe |
| Retired / fake routes | PASS — redirect to `/`, no stub pages left |
| Responsive (7 widths) + basic a11y | PASS after 3 real defects fixed (see B) |
| Native config (status bar, orientation, splash kept, haptics wiring) | PASS by config/code review; physical behaviour NOT VERIFIED |
| iOS XCUITest, 3 consecutive rounds | PASS — 3/3 rounds exit 0, each 14/14 suite + 1/1 seeded wipe |
| End-to-end flow (Phase 7) | Web PASS; iOS PARTIAL (see D/E) |

---

## B. Changes made in this session

Files this session touched (everything else in `git status` predates it or belongs to another session; see G).

### Wedding info: draft + explicit Lưu
- `src/draft.js` (new): versioned draft record under its own key (`INFO_DRAFT_KEY`), separate from committed plan data. Invalid JSON, wrong shape or old schema → dropped, never applied.
- `src/pages/Me.jsx`: every edit writes the draft (or clears it when it equals saved data). On open, a draft is restored with a visible notice ("Đã khôi phục bản nháp chưa lưu…"). **Lưu** = validate → `commit()` → only on success clear draft, flush, toast "Đã cập nhật thông tin cưới". On failure the draft stays and an inline error is shown. **Huỷ** discards the draft.
- `src/store.jsx`: new `commit(patch)` — writes synchronously, returns `true` only after `flushStorage()` confirms (native flush on iOS). A failed write leaves state unchanged.
- `src/backup.js`: `WIPE_KEYS` now includes the draft key, so "Xoá vĩnh viễn" also removes an unsaved draft. The draft is **not** a data key: it is never exported, never imported, never part of the undo snapshot.
- `src/index.css` / `src/platform/keyboard.js`: `.form-actions` is sticky above the keyboard using `--kb` (keyboard height from Capacitor Keyboard events) — no hardcoded coordinates or timeouts.

### Core workflows
- `src/pages/Tools.jsx` (Guests): accent-insensitive search, side and RSVP filters, inline edit (name/side) that keeps legacy fields, delete with undo at the original position, filtered rows act on the original index, "Xếp bàn cho khách" link. Legacy `g.name` guests display through `guestName(g) = g.n || g.name`. The RSVP checkbox now has a 44 px hit area.
- `src/pages/Prep.jsx` / `src/plan.js`: own tasks — edit title/date/priority, all-tasks view sorted by date then priority, filters Chưa xong / Đã xong / Tất cả, empty states, delete moves the done flags, undo restores both.
- `src/App.jsx`, `src/nav.js`, `src/pages/*`: retired gamification/fake routes (points, coupons, store, events, deals, merge-game, wrapped, referral, tips, business, notifications, contact, support, auth/join, gallery, blocked) now `<Navigate to="/" replace />`. `Stub` component removed (no "đang phát triển" pages). Legacy backup fields are not deleted; importing an old backup does not bring gamification back.

### Responsive / a11y defects found and fixed
1. Money amounts broke mid-number (Budget at 390 px; Home at 320/390/1024 px) → `.stat.money` flex-wrap with `white-space:nowrap` on the amount.
2. `/explore` scrolled horizontally at 320 px (`.search` had no `min-width:0`) → fixed; category grid uses `minmax(0,1fr)`.
3. Guest RSVP checkbox target was 22×22 → wrapped in a 44×44 `label.hit`.
4. iPad landscape: top bar and sidebar ignored `safe-area-inset-*` at ≥901 px (found by the other session) → padding now adds the insets. — verified on the iPad Air 11-inch (M4) Simulator by `testIPadLandscapeContentClearsStatusBar` (PASS, screenshot `ipad-snap/ipad-landscape.png`).

### Defect found in the final diff review (fixed)
- Editing a guest (Khách mời) or an own task (Chuẩn bị) remembered the row by its **index**. If the user deleted an earlier row, opened another row for editing, then tapped **Hoàn tác** on the delete toast, the indexes shifted and **Lưu wrote the edit onto a different guest/task** (silent data corruption). Both forms now remember the edited object itself and resolve it at save time (`src/pages/Tools.jsx`, `src/pages/Prep.jsx`). Reproduced first with two new Playwright tests (red), then fixed (green).
- This fix is web-layer only and was made **after** the iOS rounds and the final App.app build, so it is not yet in the iOS build (see F).

### Tech debt
- `dismissEventsIfPresent` removed from `AppUITests.swift` (the events overlay no longer exists).
- XCUITest fixes for two test defects found in the first iOS run (not product bugs):
  - `testInfoDraftSurvivesNavigation`: tapped a tab that was under the open keyboard → now dismisses the keyboard first and waits for it to disappear.
  - `testPrepTaskCompletePersists`: picked a calendar-day toggle (`aria-pressed`, exposed as a switch) instead of a task → predicate excludes day labels and filter chips.
- `tests/backup.spec.js`: removed `waitForTimeout(800)` from the "dismiss keeps data" test; it now asserts deterministically (the confirm/apply path is synchronous).

### Tests added
| File | Tests | What it covers |
|---|---|---|
| `tests/draft.spec.js` | 9 | draft separate from saved data, survives navigation/reload, Lưu persists then clears it, failure keeps it, validation, Huỷ, corrupt/old drafts discarded, Lưu above keyboard and bottom nav |
| `tests/tasks.spec.js` | 4 | create/edit/complete/delete+undo, sort, filters, empty states, persistence |
| `tests/guests.spec.js` | 6 | add/RSVP/edit, cancel, accent-insensitive search + filters, delete+undo, legacy fields |
| `tests/layout.spec.js` | 14 | 7 widths × (no number wraps, no horizontal scroll on 10 pages) |
| `tests/a11y.spec.js` | 2 | named controls, one h1, ≥24 px targets, img alt, `lang=vi`, keyboard focus visible |
| `tests/e2e-flow.spec.js` | 1 | Phase 7 steps 1–18 on web |
| `tests/unit/draft.unit.mjs` | (in unit count) | draft parse/validate/schema |
| `tests/unit/draftsafety.unit.mjs` | 5 | written by the other session, reviewed here: draft never exported/imported/snapshotted, wipe removes draft + undo snapshot, keeps AI key |
| `AppUITests.swift` | +5 | `testInfoDraftSurvivesNavigation`, `testInfoDraftSurvivesTerminate`, `testPrepTaskCompletePersists`, `testGuestRsvpPersists`, `testIPadLandscapeContentClearsStatusBar` (iPad only) |

---

## C. Data safety

| Rule | Status | Evidence |
|---|---|---|
| Draft never overwrites committed data before Lưu | PASS | `draft.spec.js`, `draft.unit.mjs`, XCUITest draft tests |
| Success shown only after the write persisted | PASS | `commit()` awaits `flushStorage()`; `draft.spec.js` failure case |
| Failure keeps the draft and shows an error | PASS | `draft.spec.js` (forced write failure) |
| Native write failure never falls back silently | Unchanged | `storage.js` not modified this session (sha1 = baseline) |
| Backup v1 still imports | PASS | `backup.spec.js` 11/11, `e2e-flow.spec.js` |
| No AI keys in backups | PASS | `backup.spec.js`, `e2e-flow.spec.js` (fake `TESTKEY-not-real-*`), XCUITest export to Files |
| Import / merge / replace semantics unchanged | PASS | `backup.js` only gained the draft key in `WIPE_KEYS`; `backup.spec.js`, `datasafety.spec.js` |
| Permanent delete removes undo snapshot (+ draft) | PASS | `testWipeRemovesUndoSnapshot`, `draftsafety.unit.mjs`, e2e step 18 |
| AI key policy on wipe | PASS | "Xoá vĩnh viễn" clears AI keys (`testPermanentDeleteRemovesKeychainKey`, e2e step 18); Settings-level wipe keeps them (`backup.spec.js`) |
| `storage.js`, `lifecycle.js`, `lifecycle.unit.mjs` | Not modified | sha1 equal to the pre-session baseline |

Known data caveats:
- Guests stored only as `{name: …}` (very old shape) show "(không tên)" because `normalize` fills `n`; the original `name` field is kept in storage and in backups (no data lost).
- An unsaved draft survives import and undo-import by design (it is not plan data). Nothing in it is saved without Lưu. This was raised as an open product question.

---

## D. Test results

All runs on this Mac (macOS 26 / Darwin 25.6, Xcode Simulator iPhone 17). No retries are configured (`retries: 0`) and no run was repeated to get a better result, except where noted.

| Test | Command | Result | Count | Exit code | Evidence |
|---|---|---|---|---|---|
| Unit | `npm run test:unit` | PASS | 72/72 | 0 | `scratchpad/rel/unit.log` |
| Lint | `npm run lint` | PASS (warnings only) | 0 errors, 12 warnings (pre-existing) | 0 | `lint.log` |
| Build | `npm run build` | PASS | — | 0 | `build.log` |
| Playwright full (final) | `npx playwright test` | PASS | 274/274 | 0 (65 s) | `pw-full-final2.log` |
| Playwright E2E | `npx playwright test tests/e2e-flow.spec.js` | PASS | 1/1 | 0 | `e2e-web.log` |
| Capacitor sync | `npx cap sync ios` | PASS | — | 0 | `capsync.log` |
| iOS P0 (round 0, before test fixes) | `bash scripts/ios-p0.sh` | FAIL (2 test defects, fixed) | 13/15 suite + export + wipe ok | 1 (596 s) | `ios-p0.log`, `p0-att/` |
| iOS targeted rerun of the 2 fixed tests | `xcodebuild test-without-building -only-testing …` | PASS | 2/2 | 0 | `fix2.xcresult` |
| iOS round 1 | `bash scripts/ios-p0.sh` | PASS | suite 14/14, wipe 1/1, export checks ok | 0 (581 s) | `rounds/round1.log`, `rounds/r1/*.xcresult` |
| iOS round 2 | `bash scripts/ios-p0.sh` | PASS | suite 14/14, wipe 1/1, export checks ok | 0 (583 s) | `rounds/round2.log`, `rounds/r2/*.xcresult` |
| iOS round 3 | `bash scripts/ios-p0.sh` | PASS | suite 14/14, wipe 1/1, export checks ok | 0 (1092 s*) | `rounds/round3.log`, `rounds/r3/*.xcresult` |
| iPad landscape safe area | `xcodebuild test-without-building -only-testing:AppUITests/AppUITests/testIPadLandscapeContentClearsStatusBar` (iPad Air 11 M4 Simulator) | PASS | 1/1 | 0 (50 s incl. build) | `ipad-landscape.xcresult`, `ipad-snap/` |
| iOS round 4 (after edit-after-undo fix) | `npm run build && npx cap sync ios && bash scripts/ios-p0.sh` | PASS | suite 15 executed: 14 passed, 1 skipped (iPad-only test on iPhone), 0 failures; wipe 1/1; "IOS P0: PASS" | 0 / 0 / 0 (589 s) | `round4/{build,capsync,ios-p0}.log`, `round4/*.xcresult` |
| Signature of round-4 App.app | `codesign --verify --strict App.app` | PASS | ad-hoc signed, Identifier `com.weddingplan.app` | 0 | `round4/ios-p0.log` |
| Unit (after draft/import policy change) | `npm run test:unit` | PASS | 74/74 | 0 | `unit-e3.log` |
| iOS round 5 (draft cleared on import) | `npm run build && npx cap sync ios && bash scripts/ios-p0.sh` | PASS | suite 15 executed: 14 passed, 1 skipped (iPad-only), 0 failures; wipe 1/1; "IOS P0: PASS" | 0 / 0 / 0 (582 s) | `round5/{build,capsync,ios-p0}.log` |
| Signature of round-5 App.app | `codesign --verify --strict App.app` | PASS | ad-hoc | 0 | `round5/ios-p0.log` |
| Unit (final, before policy change) | `npm run test:unit` | PASS | 72/72 | 0 | `unit-final2.log` |
| Lint (final) | `npm run lint` | PASS (warnings only) | 0 errors, 12 warnings | 0 | `lint-final2.log` |

\* Round 3: all tests finished by about 19:00; the script exited at 19:08:41. The roughly 8-minute gap was after the last test, in xcodebuild or simctl teardown. The cause was not determined, and no test result is affected.

The three rounds ran on the App binary built at 18:29:50 (sha1 `8e11fb71ec5a…`). The iPad test then relinked the App binary (19:10:52, sha1 `19f8608dff94…`) with a byte-identical web bundle (`public/index.html` sha1 `e88be47bc976…`). The only source change after the rounds was the new iPad-only XCUITest, which skips on iPhone.

**Signing mistake (mine, fixed):** that 19:10:52 iPad build used `CODE_SIGNING_ALLOWED=NO`, so App.app was unsigned. SplashBoard rejects the launch storyboard of an unsigned app (-67056), which shows as a black launch. The parallel session caught it. Round 4 rebuilt through `scripts/ios-p0.sh`, which ad-hoc signs, and `codesign --verify --strict` exits 0.

**Round 5** is the current iOS build (App binary built 20:48:50, sha1 `17a3a6f5d75c…`, `public/index.html` sha1 `9fc3285fd9dd…`). It adds the draft-cleared-on-import change (F-5) on top of round 4. That change is not committed. Unit tests and the parallel session's Playwright run (274/274, as reported by that session) cover it. ios-p0 has no import test.

**Round 4** contained the edit-after-undo fix. App binary built 19:46:45, sha1 `684a5e9674ea…`; `public/index.html` sha1 `988eaed75d27…`; `diff -rq dist App.app/public` shows no differences apart from Capacitor's generated files.

Evidence paths are under `/private/tmp/claude-501/-Users-edward-Desktop-App-Project/cf6e93e8-940a-435d-80ef-7151b3beac0d/scratchpad/rel/` (xcresult bundles in `rounds/`).

### Playwright count: 258 → 274
- Smoke spec: literal route list went from 83 to 73 paths → −20 tests (2 viewports). 11 fake routes were removed from the smoke list because they now redirect (`/tips`, `/business/*`, `/notifications`, `/notifications/inbox`, `/settings/blocked`, `/contact`, `/support`, `/auth`, `/join`, `/community/notifications`, `/gallery`); `/couple-diary/write/*` was added.
- New tests: draft 9, tasks 4, guests 6, layout 14, a11y 2, e2e 1 → +36.
- `journeys.spec.js` count unchanged (one guest test rewritten to the new row buttons).
- No test was deleted to make the suite pass and no assertion was weakened.

### Phase 7 — end-to-end flow
| # | Step | Web | iOS (Simulator) |
|---|---|---|---|
| 1 | First open | PASS | PASS (`testLaunchShowsHomeWithTabBar`) |
| 2 | Enter info (Lưu) | PASS | PASS (`testNamePersistsAfterRestart`) |
| 3–4 | Create / complete task | PASS | PASS complete (`testPrepTaskCompletePersists`); create NOT VERIFIED on iOS |
| 5–6 | Add guest / RSVP | PASS | PASS RSVP (`testGuestRsvpPersists`) |
| 7 | Quotation | PASS | NOT VERIFIED |
| 8 | Budget | PASS | NOT VERIFIED |
| 9 | Schedule | PASS | NOT VERIFIED |
| 10 | Navigate away / back | PASS | PASS (`testInfoDraftSurvivesNavigation`, `testNavigateBetweenTabs`) |
| 11 | Background | PASS (simulated `visibilitychange`) | PASS (`testNamePersistsAfterBackgroundWithoutWait`) |
| 12 | Terminate + relaunch | PASS (new tab, same profile) | PASS (`testNamePersistsAfterRestart`, `testInfoDraftSurvivesTerminate`) |
| 13–14 | Export, no AI key | PASS | PASS (`testExportSavedToFilesReportsSuccess` + export check in `ios-p0.sh`) |
| 15–16 | Import + verify | PASS | NOT VERIFIED (file picker on iOS) |
| 17 | Delete + undo | PASS | NOT VERIFIED on iOS (same React code as web) |
| 18 | Clear data | PASS | PASS (`testWipeRemovesUndoSnapshot`, `testPermanentDeleteRemovesKeychainKey`) |

---

## E. Native

| Item | Status | Evidence / note |
|---|---|---|
| Launch screen | PASS (config) | Capacitor default splash kept; `LaunchScreen.storyboard` unchanged this session. The splash PNGs were resized 2732²→2048² by the other session (see F). |
| Black flash | PASS (Simulator, other session's evidence) / NOT VERIFIED (device) | Parallel session measured 0/5 black cold launches after the 2048² splash change (before: 5/5 black, 0.36–0.71 s); see `NATIVE_ACCEPTANCE_REPORT.md` G.2. Not re-measured by this session. `ios.backgroundColor` = `#faf8f7`. |
| Status bar | PASS (config) / PASS (Simulator, visual) | `UIViewControllerBasedStatusBarAppearance` = true, `StatusBar` style Light (dark text) on a light-only UI (`color-scheme: light`). `testCaptureMainTabsForStatusBarReview` screenshotted all 5 tabs on iPhone 17 (`demo/snap-phone/statusbar-*.png`); dark text was readable on the light header in each. This is a human/agent visual check, not an automated contrast measurement. |
| Keyboard | PASS (Simulator) / NOT VERIFIED (device) | Sticky Lưu above keyboard via `--kb`; XCUITest asserts by geometry that Lưu is above the keyboard (`isHittable` misreports in WKWebView). |
| iPhone orientation | PASS (config) / PASS (Simulator) | `UISupportedInterfaceOrientations` = Portrait only. `testIPhoneStaysPortraitWhenRotated`: device set to landscapeLeft; the window stayed portrait for 3 s (inverted expectation) and the tab bar remained. Result: PASS, exit 0 (`demo/phone.log`). |
| iPad orientation | PASS (config) / PASS (Simulator, all four) | `~ipad` keeps all four orientations. `testIPadAllOrientationsClearStatusBar` on the iPad Air 11-inch (M4) Simulator: in portrait, landscape-left, portrait-upside-down and landscape-right, the window takes the expected shape and the first top-bar item sits at or below the status bar. Result: PASS, exit 0 (`demo/pad.log`). Two caveats. (1) The test took 983 s: XCUITest waited about 900 s for SpringBoard to go idle after the upside-down rotation. That is a harness wait, not app time, and its cause is unknown. (2) The landscape-right screenshot was captured mid-rotation and is distorted, so it is not usable as visual evidence; the geometric assertion still passed. |
| Haptics | API called: PASS (code review) · bridge called: PASS (Simulator) · felt: NOT VERIFIED | `tapLight` is used only in Home task complete, Prep task complete and Tools RSVP confirm, and only on native. Demo: the app was launched with `simctl launch --console-pty`, and `testHapticsDemoTickPrepTask` attached to it, ticked one Prep task, then unticked it. The app console showed exactly 1 `To Native ->  Haptics impact` (on tick, none on untick). Test PASS, exit 0 (`demo/haptics-normal.{log,console}`). The Simulator has no haptic engine, so "felt" needs a device. |
| Reduced motion | PASS (code review) / PASS (Simulator) | `tapLight` returns early when `prefers-reduced-motion: reduce`; no new animation framework (no GSAP). Demo: `com.apple.Accessibility ReduceMotionEnabled` set to true on the Simulator, then the same tick/untick. Result: 0 Haptics calls, while the 2 `Preferences set` calls for tick and untick still appeared, so the capture was live. Test PASS, exit 0 (`demo/haptics-reduced.*`). The setting was restored to 0 afterwards. |

---

## F. Risks and open items

1. **Bundle ID — decided.** The owner confirmed `com.weddingplan.app` (the `app.weddingplan.p7k3x2` in the mission text is not used). No change needed.
2. **Splash images — approved.** `Splash.imageset/*.png` were resized from 2732² to 2048² (same names, `Contents.json` unchanged) by the parallel session. The owner approved this change in this session.
3. **Keychain timing in XCUITest.** `testApiKeySurvivesRestartViaKeychain` / `testPermanentDeleteRemovesKeychainKey` still use `sleep(3)` / `sleep(2)` because there is no signal that the Keychain write finished. Marked as tech debt in the code.
4. **Coordinate taps in XCUITest** remain only where XCUITest offers no element: clearing a WKWebView text field (tap end of field), gentle scroll drags, and tapping outside the iOS 26 share sheet (no Close button).
5. **Draft and import/undo — decided (revised 2026-11-14 ~20:45, after 8fd02f2).** The owner first chose "keep" (in 8fd02f2), then reversed it after being shown the conflict. A successful import (replace or merge) and a successful undo-import now **clear** `pc-draft-info`. A failed import keeps both the draft and the old data, and wipe still clears the draft. The change was made by the parallel session in `src/backup.js` (+4 lines) and `tests/unit/draftsafety.unit.mjs`. It is not committed. Unit tests after the change: 74/74, exit 0 (`unit-e3.log`). The iOS build containing it is round 5 (D).
6. **Legacy `name`-only guests** show "(không tên)" (data kept).
7. **Lifecycle risks** (classified, no code changed): (a) terminate before the native flush finishes — covered by `testNamePersistsAfterBackgroundWithoutWait`; (b) draft write failure — shown as a warning, committed data untouched; (c) import interrupted — existing "Hoàn tác lần nhập gần nhất" path.
8. ~~iOS build predates the edit-after-undo fix.~~ **Resolved:** round 4 (D) rebuilt with the fix and passed `scripts/ios-p0.sh`. The fix itself is tested on web only; no XCUITest covers delete + undo while editing.
9. **Real-device behaviour** not observable on the Simulator: felt haptics, black flash timing on device hardware, hardware keyboard/predictive bar height, iPad rotation on hardware. The Simulator demo (E) covered the haptics bridge, reduced motion, orientation in all cases and the status bar, so the device pass in H is now a confirmation, not the only evidence.
10. **Demo tests added to `AppUITests.swift`:** `testIPhoneStaysPortraitWhenRotated`, `testIPadAllOrientationsClearStatusBar`, `testCaptureMainTabsForStatusBarReview` and `testHapticsDemoTickPrepTask`. The last one skips unless `HAPTICS_DEMO=1`, and the iPad test skips on iPhone. The new iPhone tests now also run inside `scripts/ios-p0.sh`, but ios-p0 has not been rerun since they were added. The demo scripts are in the scratchpad (`rel/demo/demo.sh`, `rel/demo/haptics.sh`), not in the repo.

---

## G. Git status

`git status --porcelain` before commit: 52 entries (33 before this session started). With the owner's approval, all 52 were committed locally in one commit on `master` on top of `75d1d37`. Nothing was pushed, deployed or uploaded.

- **From earlier sessions (already present at start):** `capacitor.config.json`, `index.html`, `Info.plist`, `LaunchScreen.storyboard`, `src/storage.js`, `src/data.js`, `src/main.jsx`, `src/platform/lifecycle.js`, `src/platform/native.js`, `src/ui.jsx`, `docs/ios/IOS_*`, and earlier edits to most pages.
- **This session (new or further modified):** `src/draft.js`, `src/store.jsx`, `src/backup.js`, `src/platform/keyboard.js`, `src/pages/{Me,Tools,Prep,Home,Misc,More,Pages2,Pages3}.jsx`, `src/App.jsx`, `src/nav.js`, `src/plan.js`, `src/index.css`, `package.json`, `ios/App/AppUITests/AppUITests.swift`, `tests/{draft,tasks,guests,layout,a11y,e2e-flow}.spec.js`, `tests/{journeys,datasafety,backup}.spec.js`, `tests/unit/{draft,plan}.unit.mjs`, this report.
- **Other session (`app-project-e3`):** `Splash.imageset/*.png`, `tests/unit/draftsafety.unit.mjs`, `docs/ios/NATIVE_ACCEPTANCE_REPORT.md`.

---

## H. Final gate

**PARTIAL.** Automated gates pass on web and in the Simulator as listed in D. The Simulator demo in E covers the native items as far as a Simulator can: black flash (parallel session, 0/5), haptics bridge, reduced motion, orientation and status bar. The items below still need a real device and a person; on a device they are confirmations.

Steps for the owner (real iPhone, then iPad):
1. Build and install the current working tree on a device from Xcode (`ios/App/App.xcodeproj`, scheme App). Do not change signing or Bundle ID.
2. **Black flash:** force-quit, then cold-launch 5 times while filming at 60 fps. PASS if no frame is black between the splash and the first app frame.
3. **Haptics:** on Home, tick a task; on Chuẩn bị, tick a task; in Khách mời, tick "Xác nhận" on a guest. Each should give one light tap. Turn on Settings › Accessibility › Motion › Reduce Motion and repeat: no tap. (The bridge call, and its suppression under Reduce Motion, already passed on the Simulator; this step checks the tap is felt.)
4. **Keyboard:** Của tôi › Nhập thông tin cưới, tap each field. Lưu must stay visible above the keyboard (including with the predictive bar and a hardware keyboard on iPad). Type a name, switch tab, come back: the draft is restored. Force-quit, reopen: still restored. Tap Lưu: toast "Đã cập nhật thông tin cưới".
5. **Orientation:** iPhone stays portrait when rotated. iPad rotates to all four orientations; in landscape the top bar and sidebar do not sit under the status bar or the rounded corners. (Passed on the Simulator; on a device this mainly checks the rounded corners and the hardware rotation.)
6. **Status bar:** dark text is readable on every main tab. (Passed on the Simulator from screenshots; a quick look on a device is enough.)
7. Delete the test data afterwards (Cài đặt › Xoá toàn bộ dữ liệu › Xoá vĩnh viễn).
