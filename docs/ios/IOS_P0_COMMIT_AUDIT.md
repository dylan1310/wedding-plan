# iOS Priority 0 — Independent Commit Audit

Date: 2026-11-13
Auditor: independent read-only verifier agent plus a cross-check against the saved logs. The verifier did not write the code.
Scope: commit `75d1d37` only. Priority 1 was not started.

## Audit result: **PASS** (updated 2026-11-14 after the approved sticky-header fix, see section 9.7)

The approved Option 1 fix (section 9.7) passed the individual checks and 3 consecutive full verification rounds on the working tree (HEAD `75d1d37` plus uncommitted test/marker changes). The paragraphs below record the earlier PARTIAL state and are kept for history.

### Earlier result: PARTIAL (2026-11-14, before the fix)

The commit is intact, matches the requested scope, contains no secrets, and is the same tree that was tested. Every count in the evidence matches the logs.

Status of the two failures that originally withheld PASS:

- **Playwright D5 failure.** Root cause confirmed: a race in the test's setup, not a product defect. Fixed in `tests/datasafety.spec.js` (uncommitted). It has not recurred: 220/220 runs of the affected spec, plus 3 × 276 full-suite runs.
- **iOS export failure.** Root cause confirmed: the failing run used an older, broken version of a test helper, not the committed code. The committed code has never failed (3 Stage 4 runs plus 15/15 isolated runs).

Full PASS is still withheld. Stage 4 found **a different intermittent iOS failure**, in `testApiKeySurvivesRestartViaKeychain` (1 of 3 runs). This test is unchanged since the baseline. Its root cause is now confirmed as a test-helper defect: `inSafeArea` accepts elements hidden under the sticky header (section 9.6). The fix is proposed and has not been applied yet.

## 1. Commit

| Item | Value |
|---|---|
| Hash | `75d1d37457597be785461838861e41b076d37e16` |
| Message | `fix(ios): complete priority 0 data safety` (exact match) |
| Parent | `231480a` (baseline snapshot) |
| Size | 16 files, 935 insertions(+), 77 deletions(−) |
| Reflog | `HEAD@{1}` is the commit (initial) 231480a; `HEAD@{0}` is the commit 75d1d37. There was no amend, reset or rebase. |
| Remote | `git remote -v` is empty, so no push is possible and none was done. |
| Deploy / TestFlight | None |
| Author | The local git identity, which differs from the baseline's `Wedding Plan <dev@localhost>`. This is for information only. |

## 2. Committed files

- **Source:**
  - `src/App.jsx`
  - `src/Recovery.jsx` (new)
  - `src/backup.js`
  - `src/main.jsx`
  - `src/pages/Backup.jsx`
  - `src/pages/Pages3.jsx`
  - `src/platform/share.js`
  - `src/storage.js`
  - `src/store.jsx`
- **Tests:**
  - `tests/datasafety.spec.js` (new)
  - `tests/unit/datasafety.unit.mjs` (new)
  - `ios/App/AppUITests/AppUITests.swift`
- **Script and config:**
  - `scripts/ios-p0.sh` (new, mode 755)
  - `package.json` (only the `test:unit` script changed)
- **Docs:**
  - `docs/ios/IOS_DATA_SAFETY_REPORT.md` (new)
  - `docs/ios/IOS_MASTER_AUDIT.md` (only the lint-count correction)

## 3. Scope verification — PASS

Every file maps to one of the defects D1, D2, D4 or D5:

- **D1 (permanent delete could be undone):**
  - `WIPE_KEYS` and `wipeAllData` remove the undo snapshot, the import-pending key, the last-export key, the migration snapshot, the corrupt-copy key and the WebView copy.
  - `undoImport` deletes its snapshot only after `flushStorage` succeeds.
- **D4 (silent fallback for native storage):**
  - `initStorage` has a `failed` state and a 10-second timeout.
  - There is no fallback to localStorage. `StorageUnavailable` is shown instead.
  - Write failures are shown in an alert through `role=alert`.
- **D5 (corrupt backup caused a blank page):**
  - `EXTRA_CHECKS` run inside `parseBackup` before anything is written.
  - An `ErrorBoundary` wraps the routes.
  - `readJSONAs` is used for `pc-notif` and `pc-blocked`.
- **D2 (iOS export always reported success):**
  - `shareTextFile` returns `{ok}`, `{canceled}` or `{error}` and never throws.
  - `downloadBackup` sets the last-export key only when the export succeeds.
- **AI key:** `pc-ai` is not in `DATA_KEYS`, so it is never exported.

These were **not touched**: Bundle ID, Info.plist, project.pbxproj, icon, splash, status bar, event popup, and the UI layout.

## 4. Test evidence

The pre-commit run was made on the committed tree. Its logs are in the scratchpad folder `commit-verify/`.

| Check | Result | Baseline |
|---|---|---|
| Lint (oxlint) | 13 warnings, 0 errors (the baseline archive also has 13, so there are no new warnings) | 13 |
| Unit | 40/40 pass | 12/12 |
| Playwright | 276 passed (2.6m) | 265/265 |
| Build | `index-zMoIOSPz.js` 431.73 kB (gzip 131.95 kB) | — |
| `cap sync` | exit 0 | — |
| iOS (`scripts/ios-p0.sh`) | 8/8 suite, plus 1/1 seeded wipe test, 7/7 checks on the exported file, `pc-backup-prev` removed, `IOS P0: PASS` | 6 tests |

**Tree equality:** all committed source, test and script files were last modified at or before 22:42:17. The first log (lint) was written at 22:42:27. The only edit after testing was section 7 of the data safety report, at 22:53:29. The commit was made at 22:53:45.

**Verifier re-runs after the commit:**
- Unit: 40/40, run twice.
- oxlint: 13 warnings, 0 errors.
- Playwright `tests/datasafety.spec.js`:
  - Run 1: 10 passed, 1 failed (D5 "import malformed JSON").
  - Run 2: 11/11 passed.
  - Run 3 (`--repeat-each=15` on the test that failed): 15/15 passed.

**All `ios-p0.sh` runs this session:** 3 runs.
- 2 runs: PASS.
- 1 run (before the commit): FAIL. `testExportSavedToFilesReportsSuccess` reported "App không báo đã lưu sau khi Lưu vào Tệp" (AppUITests.swift:153). In that same run, the exported file was still written and passed all 7 content checks. The final verification run on the committed tree passed.

**Tests not weakened — PASS:**
- No assertions were removed.
- `scrollTo` is now stricter: it checks that the element is inside the safe area.
- The only skip is `-skip-testing:…testWipeRemovesUndoSnapshot` in `ios-p0.sh`. The same script then runs that test on its own, after seeding the snapshot. The test fails if the seed is missing.
- There is no `test.skip`, `.only` or `fixme`.

## 5. Git status after the commit

```
 M docs/ios/IOS_MASTER_AUDIT.md       # "Answers (2026-11-13)" hunk, intentionally left out of the commit
?? docs/ios/IOS_P0_COMMIT_AUDIT.md    # this report, not committed
```

`git status --ignored` lists only build output: `dist/`, `ios/DerivedData/`, `node_modules/`, `test-results/`, and the Capacitor-generated `ios/App/App/public` and its config. Nothing was lost.

## 6. Security and secret scan — PASS

- The added lines were searched for these patterns: `AIza`, `sk-…`, `ghp_`, `xox*-`, `ATATT`, `BEGIN … PRIVATE`, password, token, api key, email and phone.
- The only hits:
  - The fixture `TESTKEY-not-real-1` in the unit tests.
  - Detection regexes in `ios-p0.sh` and in the report.
- The commit has no `dist/`, DerivedData, `.p12`, `.mobileprovision`, `.pem` or `.env` files, and no personal backup data.
- The exported backup file on the simulator has no `pc-ai` and no key-like text (checked by the script).

## 7. Remaining risks

1. **Flaky Playwright test: RESOLVED.** D5 "import malformed JSON" failed in 1 of 27 runs. The root cause is confirmed and fixed (section 9.1).
2. **iOS export test: RESOLVED, not a defect of the committed code.** `testExportSavedToFilesReportsSuccess` failed only in a run that used an older, broken version of the helper (section 9.2).
2a. **Flaky iOS UI test `testApiKeySurvivesRestartViaKeychain`: RESOLVED.** It failed in 1 of 3 Stage 4 runs. Root cause CONFIRMED as a test-helper defect (section 9.6). Approved fix applied and verified in 3 consecutive full rounds (section 9.7).
3. **Not run for real:** real native-storage init or write failures were never run on a device or the Simulator. They are covered only by unit tests with injected fakes.
4. **Error boundary is incomplete:** `ErrorBoundary` wraps only the routes, so a render error in the app shell can still blank the page. This is planned for Stage 1.
5. **Temp file:** if `writeFile` throws during export, the temp file is not deleted. Low impact.
6. **Cancel detection:** the `/cancel/i` match could label a non-share error as a cancel. This is accepted and is not a data-safety problem.
7. **Init timeout:** after the timeout, the inner init promise keeps running. `failed` still blocks every read and write, so this was judged safe.
8. **Stale header (doc only):** the header of `IOS_DATA_SAFETY_REPORT.md` still says "uncommitted working tree". It was not edited, because that would change the committed file without approval.
9. **Unverified figure:** the baseline iOS figure "2 of 3 runs 6/6, 1 run 5/6" has no saved log.

## 8. Recommendation before Priority 1

Diagnose the two flaky tests (risks 1–2) and fix their root cause. Do not just add retries. Re-run `ios-p0.sh` and the full Playwright suite at least 3 times. Then the audit can be raised to PASS.

Update 2026-11-14 (Stage 5 diagnosis): risk 2a root cause CONFIRMED (section 9.6, test-helper defect); the fix is proposed and awaits approval. The gate stays **PARTIAL** until the approved fix passes 3 consecutive full rounds.

Update 2026-11-14 (fix applied): risk 2a RESOLVED. Option 1 was approved and applied; individual tests plus 3 consecutive full rounds passed (section 9.7). Gate raised to **PASS**. Priority 1 may start.

Earlier update 2026-11-14: risks 1–2 are done. Risk 2a remains open. Next steps:
1. Confirm the 9.3 hypothesis with a deterministic diagnostic: place the key field under the sticky top bar, then tap.
2. If it is confirmed, fix the test's safe-area top bound.
3. Repeat the 3 full Stage 4 runs on a machine that stays awake and on AC power.

## 9. Flaky-test root-cause investigation (2026-11-13 / 14)

Rules followed:
- No retries, sleeps or longer timeouts were added.
- No assertion was removed or weakened.
- No production code was changed.
- Commit `75d1d37` was not amended, reset or rebased.

Scratch logs are in the session scratchpad at `flaky/`. They are not in the repo.

### 9.1 Playwright D5 "import malformed JSON": CONFIRMED (test synchronization defect)

- **Original failure:** 1 of 27 runs. The message was lost because the next run overwrote it.
- **Plain repetition did not reproduce it:** 220/220 passed (`flaky/pw1`).
- **Mechanism, confirmed by an instrumented reproduction** (`flaky/repro`):
  - `main.jsx` renders only after `initStorage()`, which lazily imports `@capacitor/core`. So `page.goto` resolves on `load` before the app has booted. This happened in 21 of 40 fresh loads.
  - `Provider` reads state with `useState(loadState)` and writes it from a passive effect.
  - A `localStorage.setItem` that lands between that read and the first save is overwritten. The test then sees name `""` instead of "Plan A".
  - The repro proved this by injecting a write right after the app's first read: the write was lost, both immediately and after reload.
- **Fix:** a new `seedState()` helper in `tests/datasafety.spec.js`, used by `importReplace` and by the D5 loop. It:
  1. Waits for the app to render and to write its initial state.
  2. Seeds the state.
  3. Reloads.
  4. Asserts that the seed landed.
- **Assertions:** no assertion was removed or changed, and one was added (the seed check).
- **Validated:**
  - 40/40 runs with the lazy chunk delayed by 0, 50, 150 or 400 ms (`flaky/repro3`).
  - 220/220 runs of the affected spec.
  - 3 × 276/276 full-suite runs (9.4).
- **Product impact:** none. In real use nothing else writes the key during boot.

### 9.2 iOS `testExportSavedToFilesReportsSuccess`: CONFIRMED (stale helper in the failing run)

- The only failing run started at 15:19:40Z. It ran the earlier `text()` helper, which used `staticTexts.containing(...)`. That call matches descendants, so it never matches a leaf StaticText. Its fallback was an exact-label match without the trailing period. The assertion therefore could not pass, whatever the app did.
- The helper was replaced with `staticTexts.matching(...)` at 15:28:01Z, which is the committed version.
- The failure was reported at `AppUITests.swift:153`. The committed assertion is at line 152, because the old helper was one line longer. This is consistent with the old helper being the one that failed.
- The screenshot and accessibility tree from the failing run show "Đã lưu hoặc gửi tệp sao lưu." on screen in time.
- The committed code has passed every run: 15/15 isolated runs (`flaky/ios1`), plus all 3 Stage 4 runs.
- **No code change was made.**

### 9.3 iOS `testApiKeySurvivesRestartViaKeychain`: CONFIRMED (test helper defect) — see 9.6; original notes kept below

- **Failure (Stage 4 run 2):** at `AppUITests.swift:208`, `typeText` threw "Neither element nor any descendant has keyboard focus". The event snapshot shows the SecureTextField at `{{41,156},{320,44}}`.
- **This test is unchanged since baseline `231480a`.** P0 did not touch it.
- **Hypothesis:**
  - The top bar `.top` is `position: sticky; top: 0; z-index: 5` (`src/index.css:22`). On mobile it wraps, and its search field sits at y = 157–207 (from snapshot `keychain-before-restart.txt` on the same Simulator).
  - The test's `inSafeArea` only requires `minY > 60`. So `scrollTo` can stop with the key field under the top bar.
  - The tap then lands on the top bar instead of the key field, so the key field never gets focus.
  - This is the same class of problem as the earlier mis-taps on the bottom tab bar, now at the top edge.
- **Not confirmed yet:**
  - The isolated loop (`flaky/ios2`) is **invalid evidence**. The Mac went into low-power sleep at 23:57:51 (battery 1%). Iterations took 1,000–2,000 s instead of about 50–95 s, and the single failure there was a different, sleep-related timeout ("Timed out while synthesizing event" at line 105).
  - A deterministic diagnostic is still needed.
- **Product impact:** none expected. A user cannot tap a field hidden under the top bar either, and would scroll it into view.

### 9.4 Stage 4 runs (all on the current working tree; HEAD `75d1d37` plus the uncommitted `tests/datasafety.spec.js` fix)

| Run | Lint | Unit | Playwright | Build | cap sync | iOS `ios-p0.sh` |
|---|---|---|---|---|---|---|
| Affected spec ×20 (23:24) | — | — | 220/220 | — | — | — |
| Run 1 (23:26) | 0 errors | 40/40 | 276/276 (2.6m) | OK, `index-zMoIOSPz.js` 431.73 kB | OK | 9 passed, **PASS** |
| Run 2 (23:37) | 0 errors | 40/40 | 276/276 (2.3m) | OK | OK | 8 passed, 1 failed (`testApiKeySurvivesRestartViaKeychain`), **FAIL** |
| Run 3 (23:46) | 0 errors | 40/40 | 276/276 (2.3m) | OK | OK | 9 passed, **PASS** |

All Stage 4 runs finished at 23:56:38, before the host went to sleep. Their results are therefore valid.

### 9.6 Stage 5 diagnosis of the Keychain test (2026-11-14)

**Approach.** I added temporary diagnostic XCUITests to `AppUITests.swift`. They were kept separate from the persistence test and **reverted afterwards**, so the file is identical to HEAD; the patch is saved at `flaky/diag2/diagnostics.patch`. They recorded the following from the accessibility tree:
- the key field frame
- the sticky header frames
- the window frame
- the tap point, plus whether it lies inside the search field or inside the key field
- `isHittable` and `inSafeArea`
- after the tap: keyboard shown, `hasKeyboardFocus` on the key field and on the search field

Screenshots were used only to corroborate the frames.

**Environment.**
- Simulator: iPhone 17, UDID `485A8808-…4399`, window `{0,0,402,874}`.
- The WebView fills the window, so the safe area is handled in CSS.
- HEAD `75d1d37`. The working tree is as in 9.5.
- Run under `caffeinate -is`, so the host stayed awake.

**Sticky header geometry (measured).**
- Search `TextField 'Tìm kiếm'`: `{64.0, 137.7, 302.0, 44.0}`, so y = 137.7–181.7.
- Its `form` element: `{20.0, 125.7, 362.0, 68.1}`, so y = 125.7–193.8.
- `.top` adds `padding-bottom: 10px` (mobile, `src/index.css:152`) and a 1px border. The **header bottom is therefore about 204.8 pt**. The screenshot shows the border at about 204 pt.
- No accessibility element is exposed for `.top` itself.
- The existing `inSafeArea` uses a fixed top bound of `minY > 60` (`AppUITests.swift:96`). That bound sits inside the header.

**Results.** Command (same for each diagnostic):
```
xcodebuild test-without-building -project App.xcodeproj -scheme App \
  -destination "platform=iOS Simulator,id=485A8808-C46F-4EB0-8483-C14BB4882399" \
  -derivedDataPath ios/DerivedData -only-testing:AppUITests/AppUITests/<test> -resultBundlePath <scratch>/r.xcresult
```

| Run | Time | Exit | Result |
|---|---|---|---|
| diag1: first attempt, `key.tap()` with the key centre under the search field | 09:16:47–09:18:40 | 65 | Key `{41,147.8,320,44}`, `isHittable=false`. `tap()` failed with "Failed to not hittable". This is a *different* signature from Run 2, so the simple "tap under the header" form of the hypothesis did not explain Run 2 on its own. |
| diag2: tests A, B and C | 09:20:03–09:34:32 | 0 | 3 tests executed, 0 failures (the diagnostics record outcomes and do not fail on them) |

*Test A: centre under the search field, explicit coordinate tap.*
- Key `{41.0,138.0,320,44}`, `isHittable=false`.
- Tap screen point (201.0, 160.0): inside the search field = true.
- After the tap: keyboard shown, `keyFocused=false`, `searchFocused=true`.
- So the tap went to the sticky header, not to the key field.

*Test B: sweep of the key's top edge relative to the sticky header (`key.tap()`, as in the original test).*

| Key frame (y range) | Visible below header (204.8) | `isHittable` / `inSafeArea` | After tap |
|---|---|---|---|
| 151.8–195.8 | 0 (fully covered) | true / true | no keyboard, no focus anywhere |
| 160.8–204.8 | 0 (fully covered) | true / true | no keyboard, no focus anywhere |
| 165.8–209.8 | 5 | true / true | key focused |
| 172.0–216.0 | 11 | true / true | no focus |
| 177.8–221.8 | 17 | true / true | no focus |
| 183.8–227.8 | 23 | true / true | key focused |
| 189.8–233.8 | 29 | true / true | no focus |
| 195.8–239.8 | 35 | true / true | key focused |
| 206.8–250.8 | 44 (fully visible) | true / true | key focused |

*Test C: the original flow, 6 iterations.* Each iteration ran `scrollTo(key)`, sampled frames at +0, 0.25, 0.5, 1 and 2 s, then ran the original `key.tap()`, `typeText`, and the saved check.
- Iterations C0–C3 and C5: key at y ≈ 314–334, fully visible.
  - Focus OK.
  - The fake key `TESTKEY-not-real-diag` was saved (`Ngắt kết nối` appeared).
- **Iteration C4 reproduced Run 2 naturally:**
  - `scrollTo` left the key at **`{41.0, 156.0, 320.0, 44.0}`**. This is the exact frame in the Run 2 error, and it lies fully under the header (y = 156–200 < 204.8).
  - It was reported `isHittable=true` and `inSafeArea=true`.
  - After `key.tap()`: no keyboard, `keyFocused=false`, `searchFocused=false`. The next `typeText` would raise the Run 2 error.
- **Momentum:** none. In every iteration the key frame was identical from +0 to +2 s, so the momentum hypothesis is rejected.

**Classification.**
- **Case A: CONFIRMED.** In Run 2 and C4 the key field is entirely under the sticky header, so any tap point inside its frame (y 156–200) is under the header (bottom about 204.8).
  - XCUITest still reports it hittable. Its accessibility hit test does not see the `.top` box, which has no accessibility element, unless the point lands on the search field (Test A).
  - The touch therefore reaches the header's non-focusable background, and nothing gets focus.
- **Case B (tap outside the header, no focus): not supported.** Every fully visible placement focused correctly: 6 of 6 (B at 206.8, plus C0–C3 and C5).
  - Partially covered placements are mixed (3 of 5 failed). That is consistent with XCUITest choosing a hit point that sometimes lands under the header.
  - The exact hit point that XCUITest chooses is not exposed, so the outcome of partially covered placements cannot be predicted.
- **Case C (focus OK, Keychain persistence fails): not observed.** All 5 typed keys were saved. Keychain persistence after restart passed in Stage 4 runs 1 and 3, in the 6 valid isolated iterations, and in every earlier run.

**Root cause.** This is a test helper defect, not a product defect:
- `inSafeArea` treats anything below y = 60 as safe, but the sticky header ends at about 204.8 on this device.
- The fling drags in `scrollTo` stop at arbitrary offsets, and about 1 in 6 left the key field under the header.
- The same helper is shared by other tests (export, wipe), so they carry the same latent risk.

A real user cannot tap a field hidden behind the header either; they scroll it into view.

**Proposed change.** NOT applied; waiting for approval.
- Make `inSafeArea` use the measured bottom edge of the sticky header instead of the fixed `60`. Require the whole element frame to sit below that edge, the same way the bottom edge is already derived from the tab bar's measured position.
- The `.top` header has no accessibility element of its own, so there are two options:
  1. **Recommended. Needs approval, because it touches production markup.**
     - Give the top bar an accessibility handle, e.g. `role="banner"` with `aria-label`, or a `data-testid` exposed as an identifier, in `src/App.jsx`.
     - The test then reads `header.frame.maxY` exactly.
     - There is no behavioural or visual change, and this is aligned with plan item P1.1a.
  2. **Test-only.**
     - Use the lowest top-bar control (`form` containing the `Tìm kiếm` field, `maxY` ≈ 193.8) as the bound.
     - This leaves about 11 pt (padding plus border) of the header unaccounted for.
     - It is safer than 60, but not exact, so it is not recommended as the final fix.
- Constraints for either option:
  - All assertions are kept.
  - No retries, sleeps or timeouts are added.
  - The diagnostic tests could be re-added as a reduced regression check: key fully under the header must give `inSafeArea == false`.

### 9.7 Approved fix applied (Option 1, 2026-11-14)

**Owner approval:** "APPROVED — Option 1". The diagnostic tests from 9.6 were **not** reapplied.

**Production change (marker only), `src/App.jsx:64`:**
```jsx
<div className="top" role="banner" aria-label="Thanh trên cùng" data-testid="app-sticky-header">
```
- The element is the real sticky container (`.top`: background, padding, border-bottom). No CSS, layout, navigation or visual change.
- **Accessibility-tree check** (XCUITest `debugDescription`, iPhone 17): the header appears as `Other, {{0.0, 0.0}, {402.0, 205.0}}, label: 'Thanh trên cùng, banner'`. WebKit appends the role to the label. `data-testid` is **not** exposed by WKWebView (no `app-sticky-header` anywhere in the tree), so the test locates the header by its accessible name. `data-testid` is kept for web tests.
- No Playwright test queries `banner` or this label (grep), so no role-query conflicts; full Playwright 276/276 confirms.

**Test helper change, `ios/App/AppUITests/AppUITests.swift`:**
```swift
static let stickyHeaderLabel = "Thanh trên cùng"
func stickyHeader() -> XCUIElement {
    app.otherElements.matching(NSPredicate(format: "label BEGINSWITH %@", AppUITests.stickyHeaderLabel)).firstMatch
}
func stickyHeaderMaxY() -> CGFloat {
    let header = stickyHeader()
    if !header.exists { snap("sticky-header-missing-\(Int(Date().timeIntervalSince1970))") }
    XCTAssertTrue(header.exists, "Không tìm thấy sticky header '\(AppUITests.stickyHeaderLabel)' trong cây accessibility")
    let f = header.frame
    let win = app.windows.firstMatch.frame
    let valid = !f.isNull && !f.isEmpty && f.height > 0 && f.maxY > win.minY && f.maxY < win.midY
    XCTAssertTrue(valid, "Khung sticky header không hợp lệ: \(f) (cửa sổ \(win))")
    return f.maxY
}
func inSafeArea(_ el: XCUIElement) -> Bool {
    guard el.exists && el.isHittable else { return false }
    let win = app.windows.firstMatch.frame
    let top = stickyHeaderMaxY()
    var bottom = win.maxY * 0.85
    let home = app.links["Trang chủ"].firstMatch
    if home.exists && home.frame.minY > win.midY { bottom = min(bottom, home.frame.minY - 8) }
    return el.frame.minY > top && el.frame.maxY < bottom
}
```
- The top bound is the header's measured `frame.maxY` (no hard-coded 204.8, no fallback to 60). A missing or invalid header fails the test immediately (`continueAfterFailure = false`) with a clear message and a tree snapshot.
- Hittability check, bottom bound and every assertion are unchanged. No retries, sleeps or timeouts added.
- New guard test `testStickyHeaderExposedToAccessibility`: the header must exist and its `maxY` must be at or below the search field's `maxY`.
- Callers (`openSettings`, export, wipe, API key, permanent delete) are unchanged and all pass.

**Verification** (runner `scratchpad/fix/run.sh`, logs in `scratchpad/fix/verify/`, run under `caffeinate -is`, Mac on AC). Every command has its own log and exit code; any non-zero marks the round FAIL.

| Step | Result |
|---|---|
| Marker test alone (after build + sync) | passed, exit 0 |
| `testApiKeySurvivesRestartViaKeychain` alone (twice: initial check and Phase A) | passed, exit 0 (96.7 s, 98.2 s) |
| Export tests alone (`…SavedToFiles…`, `…Canceled…`, `…OpensShareSheet`) | passed, exit 0 |
| Wipe test alone with seeded `pc-backup-prev` | passed, exit 0; snapshot removed from native storage |
| Phase A full sequence | lint 13 warnings/0 errors · unit 40/40 · Playwright 276 passed · build `index-Djq7pBro.js` 431.81 kB · `cap sync` 0 · `ios-p0.sh` 10/10, 7/7 export checks, `IOS P0: PASS` |

| Round | Lint | Unit | Playwright | Build | cap sync | iOS (`ios-p0.sh`) | Result |
|---|---|---|---|---|---|---|---|
| 1 (10:20–10:31) | 0 (13 w, 0 e) | 0 (40/40) | 0 (276 passed) | 0 | 0 | 0 (10/10, export 7/7, wipe OK) | **PASS** |
| 2 (10:31–10:41) | 0 (13 w, 0 e) | 0 (40/40) | 0 (276 passed) | 0 | 0 | 0 (10/10, export 7/7, wipe OK) | **PASS** |
| 3 (10:41–10:52) | 0 (13 w, 0 e) | 0 (40/40) | 0 (276 passed) | 0 | 0 | 0 (10/10, export 7/7, wipe OK) | **PASS** |

The iOS suite per round: launch/tab bar, navigate tabs, name persists, export share sheet, export saved to Files, export canceled, sticky-header marker, API key via Keychain, permanent delete removes Keychain key, seeded wipe. Export file checks: app id, version 1, `exportedAt`, plan state present and an object, no `pc-ai`, no key-like text.

**Remaining risks:**
- The header lookup depends on the Vietnamese accessible name; renaming it requires updating `stickyHeaderLabel`. It fails loudly, never silently.
- Three green rounds reduce but cannot prove absence of a 1-in-6 class flake for every caller; the defect mechanism itself is removed (an element under the header is no longer "safe").
- Risks 3–9 in section 7 are unchanged.

### 9.5 Files changed by this investigation

- `tests/datasafety.spec.js`: the `seedState` helper (+16/−5 lines).
- `src/App.jsx`: sticky header marker (1 line, section 9.7).
- `ios/App/AppUITests/AppUITests.swift`: dynamic header bound and guard test (section 9.7). The 9.6 diagnostics were not reapplied.
- `docs/ios/IOS_P0_COMMIT_AUDIT.md`: this report.

Nothing was committed. HEAD is still `75d1d37`.
