# iOS Data Safety Report — Priority 0

Date: 2026-11-13 · Baseline: git commit `231480a` · Changes: uncommitted working tree (no commit, push, deploy or TestFlight upload was made).

**Gate decision: PASS.** All four critical data-safety defects are fixed. Each has a regression test that fails on the baseline code and passes now. The full web regression, unit tests, lint, production build, iOS Simulator build and the full iOS XCUITest suite all pass. An independent QA review returned PASS.

## 1. Results: baseline vs. now

| Check | Command | Baseline (`231480a`) | After Priority 0 |
|---|---|---|---|
| Lint | `npx oxlint src` | 0 errors, 13 warnings | 0 errors, 13 warnings (no new warnings) |
| Unit | `npm run test:unit` | 12/12 | 40/40 (12 old + 28 new) |
| Playwright (full) | `npx playwright test` | 265/265 | 276/276 (265 old + 11 new) |
| Production build | `npx vite build` | OK, main chunk 425.8 kB (gzip 130.1 kB) | OK, main chunk 431.7 kB (gzip 132.0 kB) |
| iOS Simulator build | `scripts/ios-p0.sh` (build-for-testing, ad-hoc signed, iPhone 17) | OK | OK |
| iOS XCUITest | `scripts/ios-p0.sh` | 6 tests; 2 of 3 runs 6/6, 1 run 5/6 (known tab-bar mis-tap flake) | 9/9 in the final run, plus host checks of the exported file and native storage |

The baseline lint count was first recorded as "3 warnings" in `IOS_MASTER_AUDIT.md`. That was wrong: only the last 3 lines of output had been read. It has been corrected to 13.

Logs, all in the session scratchpad `/private/tmp/claude-501/-Users-edward-Desktop-App-Project/cf6e93e8-940a-435d-80ef-7151b3beac0d/scratchpad/`:
- `p0-red.log`: unit tests run against the baseline code.
- `p0-red-playwright.log`: Playwright run against a baseline copy.
- `pw-p0b.log`: the final full Playwright run.
- `ios-p0.log`, `ios-p0b.log`, `ios-p0c.log`: the three iOS runs. Only the last one is final.

## 2. Defects

### D1: Permanent deletion could still be undone

- **Root cause.** Backup "Xóa dữ liệu" and "Xoá vĩnh viễn" removed only the plan keys. Other copies of the plan stayed behind:
  - the import-undo snapshot `pc-backup-prev`
  - `pc-import-pending`
  - `pc-last-export`
  - the migration snapshot
  - the corrupt-data copy
  - on iOS, the old WebView localStorage copy

  As a result, "Hoàn tác lần nhập gần nhất" could bring deleted data back, including after a restart.
- **Fix.** `src/backup.js`: `WIPE_KEYS` covers every key that holds plan data. The async `wipeAllData()` does four things:
  1. Removes each key from the active store and from the WebView copy.
  2. Waits for native writes to finish.
  3. Reads every key again to check it is gone.
  4. Returns `{ok}`.

  Both delete buttons await it and show an error instead of navigating away if it fails. The confirm text now says the undo snapshot is deleted too. AI keys are still kept by "Xóa dữ liệu" and removed by "Xoá vĩnh viễn", as before.
- **Follow-up fix from QA.** Undo removed its snapshot before the restored data was confirmed written. If that native write failed, the user could not retry. The new `undoImport()` removes the snapshot only after the restored data has been flushed successfully.
- **Tests.**
  - Unit tests:
    - web
    - native delete → restart → no undo and no resurrection
    - an existing install is not overwritten by stale WebView data
    - a failed undo keeps the snapshot, survives a restart and succeeds on retry
  - Playwright: an import → undo control test, plus both delete buttons → two restarts → no undo button and no `pc-backup-prev`.
  - XCUITest `testWipeRemovesUndoSnapshot`:
    1. The host seeds `pc-backup-prev` into the app container's Preferences.
    2. The test asserts that the undo button exists.
    3. It wipes the data and confirms with "Ok".
    4. It relaunches the app twice and asserts each time that the undo button is gone.
    5. The host then checks that the key is gone from the native plist.

  The existing `testPermanentDeleteRemovesKeychainKey` still passes.
- **Red evidence on the baseline.** 3 D1 unit tests and 2 D1 Playwright tests fail. The new undo-retry test fails on the previous code with `b.undoImport is not a function`; that code removed the snapshot unconditionally.

### D4: Native storage init failure silently fell back to temporary storage

- **Root cause.** If Capacitor Preferences failed to load on iOS, the app ran on WebView localStorage and accepted writes that could be lost or later overwrite real data. Native write failures were swallowed.
- **Fix.** `src/storage.js`:
  - A native init failure, or a hang longer than 10 s, sets `failed`. There is no fallback store.
  - While `failed` is set, `readRaw` returns null and `writeRaw`/`removeRaw` return false.
  - `src/main.jsx` renders `StorageUnavailable` (`src/Recovery.jsx`). It explains that the data has not been changed and offers "Thử lại", which reloads and retries init.
  - Each native write is tracked. A failure is reported through `onWriteStatus`, and `store.jsx` then shows the save-failed notice with `role="alert"`. The notice clears when a later write for the same key succeeds.
  - The first-run copy from WebView localStorage runs only when the import marker is absent AND Preferences is empty, so existing native data is never overwritten.
- **Tests.** Unit tests cover:
  - init failure: no fallback, writes refused, existing data untouched
  - init hang: timeout
  - write failure surfaced, then recovery
  - wipe failure reported as not ok
- **Red evidence.** 4 D4 unit tests fail on the baseline.
- **Limitation.** A real Preferences failure cannot be induced on the Simulator without modifying the app binary. This path is verified with injected fakes only.

### D5: Corrupt backup files caused a blank page

- **Root cause.** Import did not check the types of the secondary keys, so a bad `pc-notif` or `pc-blocked` was written. Pages then called `JSON.parse` on it at render time, threw, and with no error boundary the result was a white screen.
- **Fix.**
  - `parseBackup` is pure. It validates everything before anything is written:
    - size and JSON
    - `app`, `version` (type and supported range) and the shape of `data`
    - string types per key
    - `pc-notif` must be an object of booleans and `pc-blocked` must be an array of strings
    - length limits
    - the list and map fields of the plan, `budget` and `schemaVersion`
  - A rejected file shows a message with `role="alert"` and leaves the data unchanged.
  - Pages read stored values through `readJSONAs`, which falls back to defaults.
  - `ErrorBoundary` wraps the routes, so a render error shows a recovery card instead of a white screen.
- **Tests.**
  - 15 unit cases for malformed backups.
  - Playwright: 6 import cases (malformed JSON, missing fields, invalid types, bad `pc-notif`, bad `pc-blocked`, unsupported version). Each must be rejected with a message, keep the data, and leave the affected pages rendering.
  - Playwright: corrupt values already stored render defaults.
  - The backup format is unchanged: `{app:'plan-cuoi', version:1, …}`. The v1 legacy and v2 fixtures still import.
- **Red evidence.** 6 D5 unit tests and 3 D5 Playwright tests fail on the baseline.

### D2: iOS export always reported success

- **Root cause.** Export was fire-and-forget: the success message appeared before and regardless of the Share Sheet outcome, and `pc-last-export` was updated even on cancel or error.
- **Fix.**
  - `src/platform/share.js` `shareTextFile` does the following:
    1. Writes the file to Cache.
    2. Reads it back and compares it with what was written.
    3. Opens the Share Sheet.
    4. Returns `{ok:true}` only when the Share Sheet reports that it completed.
  - It returns `{canceled:true}` on the plugin's "Share canceled" and `{error}` for any other failure, including a write failure or a mismatch.
  - It never throws, and it always deletes the temp file once it has been written.
  - `downloadBackup` sets the last-export time only on success.
  - Backup.jsx shows a busy state and a different message for each outcome:
    - success: "Đã lưu hoặc gửi tệp sao lưu."
    - cancel: "Đã huỷ. Chưa có bản sao lưu nào được lưu."
    - error: "Không xuất được tệp sao lưu: …"
    - web: "Đã tạo tệp sao lưu, trình duyệt đang tải xuống."
- **Tests.**
  - Unit tests: success with a content check and the temp file deleted; cancel; plugin, write and corrupt-file errors; last-export set only on success.
  - Playwright: the web message.
  - XCUITest `testExportSavedToFilesReportsSuccess`:
    1. Asserts that no success message is shown while the sheet is open.
    2. Taps "Save to Files", then "On My iPhone", then "Save", and "Replace" if it is offered.
    3. Asserts that the success message appears.
  - XCUITest `testExportCanceledIsNotSuccess`:
    1. Dismisses the sheet by tapping outside it, because iOS 26 has no Close button.
    2. Asserts that the sheet closes and that "Đã huỷ…" is shown.
    3. Asserts that no success message is shown.
- **Exported file verified on the Simulator.** The host script read the real saved file, `File Provider Storage/plan-cuoi-backup-2026-11-13.json` (499 bytes):
  - `app` is `plan-cuoi`, `version` is 1, and `exportedAt` is present
  - the plan state is present and is an object
  - there is no `pc-ai`
  - there is no API-key text (`TESTKEY…` or `sk-…`)
- **Red evidence.** 4 D2 unit tests and 1 Playwright test fail on the baseline.

## 3. Independent QA

A separate read-only verifier agent reviewed the diff against `231480a` and reran the checks itself:
- unit tests: 39/39 at the time, before the undo follow-up test was added
- lint: 13 warnings, 0 errors
- `tests/datasafety.spec.js`: 11/11
- a baseline reproduction: 17 of 27 tests red

It also checked the Capacitor Share plugin source to confirm the cancel message. **Verdict: PASS.**

Residual risks it reported and how each was handled:

| # | Risk | Severity | Action |
|---|---|---|---|
| 1 | Undo deleted the snapshot before the restored data was confirmed written | Medium | **Fixed** (`undoImport`), with a red/green unit test |
| 2 | `ErrorBoundary` wraps only the routes; a render error in the shell (header, tabs, notice) could still blank the page | Low–medium | Open. Planned for Stage 1: an outer boundary and a test |
| 3 | `initStorage` treats a failed `import('@capacitor/core')` as web | Low | Open. Practically unreachable because the module is bundled |
| 4 | A partially written temp file is not deleted if `writeFile` itself throws | Low | Open. iOS purges the Cache directory |
| 5 | `/cancel/i` could label a non-share error as a cancel | Low | Accepted. Both outcomes are non-success and neither sets last-export |
| 6 | After the init timeout, the inner promise keeps running | Low | Accepted. `failed` stays set, so all reads and writes stay blocked |

## 4. Test-harness problems found and fixed during verification

None of these was a product defect. The fixes make the assertions stricter, not weaker.

1. **Wrong place for the seed.** `defaults write com.weddingplan.app …` writes to the Simulator-global preferences domain. The app can read that domain but cannot delete from it, so the first wipe test run failed falsely. The script now seeds the app container's Preferences plist and checks that plist afterwards. The stray global key was removed.
2. **No Close button.** The iOS 26 Share Sheet has no Close button. The cancel test now dismisses the sheet by tapping outside it and asserts that the sheet is gone.
3. **Vacuous text helper.** `text()` used `staticTexts.containing(…)`, which matches descendants rather than the element itself. That made the `XCTAssertFalse(… .exists)` checks vacuous. It now uses `matching(…)`.
4. **Wrong confirm button.** The wipe confirm now taps the "Ok" button by name and asserts that it exists, instead of tapping the last button.
5. **Hidden failures.** `scripts/ios-p0.sh` now returns a non-zero exit code when any step fails.

## 5. Not verified / limits

- A real native storage init or write failure on a device. This is covered only by unit tests with injected fakes (see D4).
- The final iOS suite was run once on the final code. The earlier tab-bar mis-tap flake did not occur, but one run does not prove it is gone. Stage 1 will replace coordinate taps with accessibility identifiers.
- No physical device and no TestFlight. A free Apple ID cannot use TestFlight.

## 6. Found during P0, out of scope (for P1/P2)

- The backup card on iOS still says "Dữ liệu chỉ nằm trong trình duyệt này" ("data only in this browser"). That is wrong wording on iOS but does not cause data loss.
- Seating chart guest names (`More.jsx` uses `g.name`, but guests are `{n, side, ok}`) are Priority 2.

## 7. Commit evidence (pre-commit re-verification, 2026-11-13)

Re-run on the exact working tree that was committed, after two non-functional fixes: a wrong script name in a Swift test comment, and a default derived-data directory for `scripts/ios-p0.sh` so it runs without arguments. Logs are in the session scratchpad folder `commit-verify/`.

| Check | Command | Result |
|---|---|---|
| Lint | `npx oxlint src` | exit 0, 13 warnings, 0 errors (same as baseline) |
| Unit | `npm run test:unit` | 40 tests, 40 pass, 0 fail |
| Playwright (full) | `npx playwright test` | 276 passed, 0 failed, 0 skipped, 0 flaky (2.6 min) |
| Production build | `npx vite build` | exit 0; `index-zMoIOSPz.js` 431.73 kB (gzip 131.95 kB) |
| Capacitor sync | `npx cap sync ios` | exit 0 |
| iOS build + XCUITest | `bash scripts/ios-p0.sh` (fresh derived data in `ios/DerivedData`) | build OK; 8/8 suite tests + 1/1 seeded wipe test passed; exported file checks 7/7 ok; `pc-backup-prev` removed from the app container's native storage; `IOS P0: PASS`, exit 0 |

No tests were skipped. `-skip-testing` in the script only separates the seeded wipe test, which then runs on its own in the same script. Commit scope: Priority 0 files only. The "Answers (2026-11-13)" section of `IOS_MASTER_AUDIT.md` is Stage 0 owner-decision material and was intentionally left uncommitted in the working tree.
