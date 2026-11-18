# Quality and data-integrity report

Date: 2026-11-16 · Branch `master` · HEAD `8fd02f2` (nothing committed or pushed in this task)

Scope: iOS verification, removal of fabricated vendor data, invitation copy, the Profile "delete" action, and full regression. The personalization redesign was **not** started.

Status words: **PASS** = ran, all green. **PARTIAL** = ran, some parts not covered. **NOT VERIFIED** = not run. **FAIL** = ran, failed.

## 1. Summary

| Area | Result | Evidence |
|---|---|---|
| Unit tests (`npm run test:unit`) | PASS: 78/78 (74 before + 4 new) | `unit3.log`, run after the last code edit |
| Lint (`npm run lint`, oxlint) | PASS: 0 errors, 12 warnings (same 12 as baseline) | `lint3.log`, run after the last code edit |
| Production build (`npm run build`) | PASS: exit 0 | `build2.log` |
| `npx cap copy ios` | PASS: exit 0; `dist/index.html` and `ios/App/App/public/index.html` both sha1 `421529fa56fe77…` | `capcopy2.log` |
| New Playwright spec `tests/integrity.spec.js` | PASS: 16/16 | `pw-integrity.log` |
| Same spec against HEAD (old code) | 14 of 16 FAIL, as intended (the 2 that pass check delete behaviour, which was deliberately not changed) | `pw-integrity-HEAD.log`, `pw-integrity-HEAD-fav.log` |
| Relevant Playwright specs (9 files) | PASS: 102/102 | `pw-relevant.log` |
| Full Playwright suite | PASS: 290/290, 0 flaky, 0 skipped, `retries: 0` | `pw-full.log` |
| iOS P0 (`scripts/ios-p0.sh`, iPhone 17 simulator) | PASS (simulator): 16 passed, 3 skipped, 0 failed + seeded wipe test 1/1 + export checks ok | `ios-p0-2.log` |
| Bundle ID | PASS: `com.weddingplan.app` everywhere | section 3 |
| Physical device | NOT VERIFIED | section 9 |

Evidence logs are in the session scratchpad folder `final/` (not in the repo).

## 2. iOS

Two runs of `scripts/ios-p0.sh` (ad-hoc signed `build-for-testing`, iPhone 17 simulator, iOS Simulator runtime on this Mac). Each started only after no other runner was active.

| Run | When | Result |
|---|---|---|
| Baseline, before this task's fixes | 2026-11-16 08:54–09:05 | PASS, exit 0: 19 executed, 16 passed, 3 skipped, 0 failures; export checks ok; seeded wipe test 1/1 |
| **After fixes** (counts below) | 2026-11-16 09:15–09:25, 10 min 22 s | **PASS, exit 0** |

After-fix run:
- Suite (without the seeded wipe test): 19 executed, **16 passed, 3 skipped, 0 failures**. Passed includes `testPermanentDeleteRemovesKeychainKey` with the new link label "Xoá toàn bộ dữ liệu trên thiết bị", plus Keychain survival, export (shared / cancelled / saved to Files), draft survival, persistence after restart and background, navigation, portrait lock and accessibility.
- Skipped (by design, not failures): `testHapticsDemoTickPrepTask` (only with `HAPTICS_DEMO=1`), `testIPadAllOrientationsClearStatusBar` and `testIPadLandscapeContentClearsStatusBar` (iPad only; run on iPad Air was not part of this task).
- Exported backup file read from the simulator's Files storage (499 bytes): app id, version 1, `exportedAt`, plan state present and an object, no AI key, no API key text: all ok.
- Seeded wipe test `testWipeRemovesUndoSnapshot`: 1/1 passed; `pc-backup-prev` confirmed removed from native storage.

The built app contains this task's web code: `App.app/public/index.html` has the same sha1 as `dist/index.html` (`421529fa56fe77…`), and the bundled JS contains the new vendor note text.

Status: **PASS on the simulator.** It is not a physical-device result (section 9).

## 3. Bundle ID

`com.weddingplan.app` is the source of truth. `app.weddingplan.p7k3x2`, quoted in an earlier brief, is wrong and appears nowhere in the project.

| Place | Value |
|---|---|
| `ios/App/App.xcodeproj/project.pbxproj` (App target) | `com.weddingplan.app` |
| `project.pbxproj` (AppUITests target) | `com.weddingplan.app.UITests` |
| `capacitor.config.json` `appId` | `com.weddingplan.app` |
| Built `ios/DerivedData/.../Debug-iphonesimulator/App.app/Info.plist` `CFBundleIdentifier` (built 09:15) | `com.weddingplan.app` |

Bundle ID, signing, entitlements and provisioning were not changed.

## 4. Explore vendor audit (P1)

### What was wrong

All 18 entries in `VENDORS` (`src/data.js`) carried a star rating, a review count and, for 7 of them, a price. None of it had a source. The app showed it as fact in Explore cards, a "minimum rating" filter, vendor detail, Favorites, Compare, and Hoa's suggestions (which sorted by rating). Several names are real businesses (for example White Palace, Gem Center, Sheraton Grand), so the invented numbers could be read as claims about them.

### Original values (removed)

From `git show 8fd02f2:src/data.js`:

| id | type | name | area | rating | reviews | price |
|---|---|---|---|---|---|---|
| 1 | venue | White Palace Phạm Văn Đồng | Gò Vấp, TP.HCM | 4.8 | 1203 | 8.000.000đ/bàn |
| 2 | venue | Riverside Palace | Quận 4, TP.HCM | 4.9 | 982 | 7.500.000đ/bàn |
| 3 | venue | Trống Đồng Palace | Bình Thạnh, TP.HCM | 4.7 | 855 | 6.800.000đ/bàn |
| 4 | venue | Gem Center | Quận 1, TP.HCM | 4.9 | 1410 | 9.200.000đ/bàn |
| 5 | venue | Capella Mansion | Hoàn Kiếm, Hà Nội | 4.8 | 640 | 7.000.000đ/bàn |
| 6 | venue | Sheraton Grand | Tây Hồ, Hà Nội | 4.9 | 521 | 12.000.000đ/bàn |
| 7 | studio | Nhẹn Studio - Phim Trường | Long An, Tây Ninh | 5.0 | 748 | – |
| 8 | studio | KIM Wedding Studio | Long Bình, Đồng Nai | 5.0 | 451 | – |
| 9 | studio | Chụp hình cưới đẹp Gia Lai | Diên Hồng, Gia Lai | 5.0 | 444 | – |
| 10 | studio | CaLey Wedding - chụp ảnh cưới | An Khánh, Hà Nội | 5.0 | 267 | – |
| 11 | studio | Sago Wedding | Đức Nhuận, TP.HCM | 4.9 | 717 | – |
| 12 | studio | Sam Wedding - chụp ảnh cưới | Đông Hòa, TP.HCM | 4.9 | 466 | – |
| 13 | dress | Áo Cưới Đẹp Tân Phú | Tân Phú, TP.HCM | 4.9 | 320 | – |
| 14 | dress | Lilly Bridal | Cầu Giấy, Hà Nội | 4.8 | 210 | – |
| 15 | makeup | Hana Makeup | Quận 3, TP.HCM | 4.9 | 188 | – |
| 16 | jewelry | Tiệm Vàng Kim Ngân | Quận 5, TP.HCM | 4.7 | 95 | – |
| 17 | honeymoon | Du lịch Phú Quốc 4N3Đ | Phú Quốc, Kiên Giang | 4.8 | 140 | 12.000.000đ/cặp |
| 18 | vest | Vest Men Studio | Quận 10, TP.HCM | 4.8 | 120 | – |

Verdict for every row: rating, review count and price are **unsupported**. They were removed. Name, type and area were kept but are also unverified, so the whole list is now labelled as a reference list. No replacement data was invented.

### What changed

- `src/data.js`: removed `rating`, `reviews` and `price` from all 18 entries. Ids are unchanged, because favourites, compare, picks, quote requests and board status in saved plans point at them; no user data is touched or migrated. Added `VENDOR_NOTE`: the list is for reference, not verified by Plan Cưới, not affiliated, has no prices or ratings, and names or areas may have changed.
- Explore: note card above the categories with a "Thêm nhà cung cấp của anh chị" button to `/board`; every card says "Tham khảo · chưa xác minh"; the rating filter, stars, review counts and prices are gone.
- Vendor detail: area plus the note, no rating or price.
- Favorites: no rating.
- Compare: rows are now Loại / Khu vực / "Giá, đánh giá: Chưa có, anh chị tự hỏi". This also fixes an old bug where every non-venue was labelled "Studio".
- Hoa (`AskHoa.jsx`): no longer sorts by rating; the reply says the names come from the unverified reference list and points to the vendor board.

### The couple's own vendors

New "Nhà cung cấp của tôi" section at the top of Bảng nhà cung cấp (`/board`, `MyVendors` in `Pages3.jsx`):

- Fields: name (required, error shown inline), type, contact, quoted price ("Giá đã báo"), note.
- Status per vendor (Chưa chọn / Đang báo giá / Đã đặt lịch), edit, delete with a Hoàn tác toast that puts the item back where it was.
- Stored in the plan state as `myVendors`, so it persists, is exported in backups and is wiped by the full delete.
- Backup (`src/backup.js`): `parseBackup` rejects a non-array `myVendors`; merge keeps both lists. (Superseded by the Backup Merge fix, section 11: a same-id vendor with different content is now kept as a second copy instead of being dropped.) Backup version stays 1; AI keys are still never exported.

### Tests

- Unit (`tests/unit/backup.unit.mjs`, +4): `myVendors` round-trips through export and import; merge rule; non-array rejected; all 18 vendors have no `rating` / `reviews` / `price`, ids unique, note present.
- Playwright (`tests/integrity.spec.js`): Explore, detail, Compare and Favorites contain no stars, "4,8"-style ratings, review counts or "đ/bàn" prices and no rating filter; the note and per-card label are shown; full add / validate / edit / status / delete / undo / reload flow for own vendors.

## 5. Invitation copy (P2)

The app makes a card the couple can preview on this device. There is no shareable link, no hosted page and no way for guests to reply. The old copy said otherwise.

| Where | Before | After |
|---|---|---|
| Help › Thiệp cưới | "Chọn mẫu, nhập thông tin, lưu và chia sẻ link thiệp cho khách." | Explains preview on this device, says Plan Cưới cannot make a link yet, suggests sending a screenshot |
| Invitations page title | Thiệp cưới online | Thiệp cưới, plus a note (`invite-note`) saying the same |
| Home / Prep / Me entries | Thiệp cưới online · "Tạo thiệp và trang xác nhận (tham dự)" | Thiệp cưới · "Làm thiệp xem trên máy, ghi khách xác nhận" |
| RSVP page | "Phản hồi của khách" | "Ghi khách xác nhận", with a note that guests cannot reply through Plan Cưới and the couple types names in |
| Guest list empty state | "Khách xác nhận qua trang thiệp cũng hiện ở đây." | "Khách anh chị ghi ở mục Ghi khách xác nhận (trong Thiệp cưới) cũng hiện ở đây." |

Regression test: `tests/integrity.spec.js` checks 7 routes for "Thiệp cưới online", "chia sẻ link", "gửi link", "trang xác nhận", "Phản hồi của khách" and "xác nhận qua trang thiệp", and checks the new on-device wording is shown.

Not changed: the Cẩm nang article title "Cách tạo thiệp cưới online miễn phí". It is a general topic, not a feature claim, and the article body is still a placeholder (see section 8).

## 6. Profile destructive action (P1)

| | Before | After |
|---|---|---|
| Profile link | Xoá tài khoản | Xoá toàn bộ dữ liệu trên thiết bị |
| Page title | Xoá tài khoản | Xoá toàn bộ dữ liệu trên thiết bị |
| Explanation | short | Says there is no account; lists what is deleted: the whole plan, email / phone / other settings, the unsaved info draft, the undo snapshot of the last backup import, saved AI keys (Keychain on iPhone/iPad). States that exported backup files are **not** deleted and suggests exporting first |
| Confirmation | `window.confirm` | `window.confirm` naming the plan, draft, undo snapshot and AI keys, "Không thể hoàn tác" and that exported backups stay |
| Button | Xoá vĩnh viễn | Same label; disabled with `aria-busy` while deleting |

Behaviour is unchanged on purpose: cancel does nothing; accept runs `wipeAllData()`, `clearAi()`, `flushStorage()` and only then navigates to `/`; an error keeps the user on the page with a message. Success is never reported early. Undo, draft and backup safety code was not modified (`storage.js`, `lifecycle.js` untouched).

The button label was kept: a "Đang xoá…" label was tried and reverted, because the XCUITest waits for the button to disappear and would then pass too early.

Tests:
- Playwright: Profile shows the new link and no "Xoá tài khoản"; the page lists all 5 items and the "Không bị xoá" line; **cancel** keeps plan data and the AI key and stays on the page (the dialog text is asserted); **accept** removes plan data and the AI key and lands on `/`. The existing `datasafety.spec.js` and `journeys.spec.js` deletion tests still pass.
- XCUITest `testPermanentDeleteRemovesKeychainKey`: only the link locator was updated to the new label; assertions unchanged.

## 7. Files modified

This task:

- `src/data.js`, `src/pages/Explore.jsx`, `src/pages/Docs.jsx`, `src/pages/Pages2.jsx`, `src/pages/Tools.jsx`, `src/pages/AskHoa.jsx`: vendor data and display.
- `src/pages/Pages3.jsx`: `MyVendors`, Board, invitation help / page / RSVP copy, Profile link, deletion page.
- `src/pages/Home.jsx`, `src/pages/Prep.jsx`, `src/pages/Me.jsx`: invitation entry copy.
- `src/backup.js`: `myVendors` validation and merge.
- `ios/App/AppUITests/AppUITests.swift`: deletion link locator.
- `tests/unit/backup.unit.mjs`: 4 tests added.
- `tests/integrity.spec.js`: new, 16 tests.
- `docs/QUALITY_AND_DATA_INTEGRITY_REPORT.md`: this file.

Already modified before this task and left as they were, apart from the AppUITests locator above: `docs/ios/APP_COMPLETION_REPORT.md`, `docs/ios/NATIVE_ACCEPTANCE_REPORT.md`, `ios/App/AppUITests/AppUITests.swift` (demo tests), `src/backup.js` (draft cleared after a successful import or undo), `tests/unit/draftsafety.unit.mjs`.

No test was deleted or weakened. One assertion in the new spec was corrected while writing it (a locator matched a vendor name that contains "Studio"); it now checks the exact cells of the "Loại" row.

## 8. Known limitations and remaining issues

**P1**
- **Merge import drops some incoming data**: FIXED in the follow-up task, see section 11 (uncommitted). Original finding: `mergeState` starts from `{...incoming, ...current}` and only merges a fixed list of fields. For `schedule`, `invites`, `vstatus`, `bookmarks`, `tags` and `taste`, if the device already has any value, the backup's value is dropped entirely. Reproduced with a script: device schedule `[07:00 Trang điểm]` + backup schedule `[08:00 Rước dâu]` → merged keeps only 07:00; same for invites and vstatus. Replace import is not affected, and a device with no such data keeps the backup's. Proposed fix: merge these fields like the others (arrays by `uniq` or id, maps by key with the device winning), with unit tests. It is in data-safety code outside this brief, so it needs approval.
- Physical-device checks (section 9).

**P2**
- Reference vendor names and areas are unverified; they are now labelled as such. Owner should decide whether to keep, trim or replace the list with sourced data.
- Cẩm nang articles are titles with a "Nội dung bài viết sẽ được bổ sung" placeholder.
- AI model ids unverified (F-15); AI key in plain `localStorage` on web (F-14).
- 12 pre-existing lint warnings.
- `scripts/ios-p0.sh` has no `-resultBundlePath`, so its second `xcodebuild` overwrites the first run's `.xcresult`. Skipped-test names had to be derived from the test list.

## 9. Physical-device limitation

All iOS results are from the iPhone 17 simulator. Not verified on a real iPhone or iPad: felt haptics, the black flash at launch, hardware keyboard behaviour, Keychain on a real device, and the share sheet saving to real Files / iCloud. The native acceptance limitation stays open until someone runs these on hardware.

## 10. Git

The work in sections 1–9 was committed with owner approval as `05ad3b0` ("fix: improve wedding data integrity and local vendor management", parent `8fd02f2`, 15 files). Not pushed (no remote), not deployed. The Backup Merge fix in section 11 is **not committed**.

Working tree at the end of the original task (before `05ad3b0`), for the record:

```
 M docs/ios/APP_COMPLETION_REPORT.md      (before this task)
 M docs/ios/NATIVE_ACCEPTANCE_REPORT.md   (before this task)
 M ios/App/AppUITests/AppUITests.swift    (before this task + deletion locator)
 M src/backup.js                          (before this task + myVendors)
 M src/data.js
 M src/pages/AskHoa.jsx
 M src/pages/Docs.jsx
 M src/pages/Explore.jsx
 M src/pages/Home.jsx
 M src/pages/Me.jsx
 M src/pages/Pages2.jsx
 M src/pages/Pages3.jsx
 M src/pages/Prep.jsx
 M src/pages/Tools.jsx
 M tests/unit/backup.unit.mjs
 M tests/unit/draftsafety.unit.mjs        (before this task)
?? docs/QUALITY_AND_DATA_INTEGRITY_REPORT.md
?? tests/integrity.spec.js
```

Nothing was committed, pushed, deployed or uploaded to TestFlight.

## 11. Backup Merge P1 (follow-up task, 2026-11-16)

Status: **fixed in the working tree, not committed** (commit needs separate approval).

### Root cause

`mergeState` built its result as `{ ...incoming, ...device }` and then merged only a fixed list of fields. Every other field took the device's value whole whenever the device had one. So `schedule`, `invites`, `vstatus`, `bookmarks`, `tags` and `taste` from the backup were dropped as soon as the device had any value for that field, and the import still reported success. A device without the field kept the backup's. Replace mode was not affected. The same pattern made `myVendors` drop a backup vendor whose id matched one on the device.

Contributing gap: `parseBackup` did not check the type of these fields, so a backup with, for example, `invites: "x"` or a schedule entry without a date was accepted and could break a page after import.

### Semantics (now implemented)

| Group | Shape | Merge rule | Same id / key, different content |
|---|---|---|---|
| `schedule` (lịch hẹn) | list of `{ id, t, d }` | union by `id` | keep the device item **and** the backup item; the backup item gets a fresh id of the same type (number → next free number, string → `id-2`, `id-3`…); reported to the user |
| `invites` (thiệp) | list of `{ id, theme, groom, bride, date, place, msg }` | union by `id` | as above |
| `myVendors` | list of `{ id, name, type, … }` | union by `id` | as above (changed from "device wins") |
| `bookmarks` | list of post ids | set union, device order first | n/a |
| `tags` | list of strings | set union, device order first | n/a |
| `vstatus` | vendor id → status | add keys missing on the device | device value kept, backup value not used; reported to the user |
| `taste` | question → answer | add keys missing on the device | as `vstatus` |

Other rules:

- Same id and identical content: kept once. Items without an id are de-duplicated by content.
- Fresh ids never collide with any id on the device or anywhere in the backup.
- Empty arrays, empty objects, `null` or a missing field in the backup add nothing and remove nothing. `null` on the device and data in the backup: the backup's data is stored.
- Repeated import of the same file changes nothing after the first time, including items that conflicted (the earlier copy is recognised).
- Maps keep the device value on conflict because a status or quiz answer is one value: keeping both is not possible. This is not silent: after a merge with conflicts, a dialog lists, per group, how many items were kept twice or which device values were kept, before the page reloads. Undo ("Hoàn tác lần nhập gần nhất") stays available.
- Unchanged: Replace mode, backup `version: 1`, AI keys never exported or imported, undo snapshot written before any data, rollback in `catch`, interrupted-import flag, the draft cleanup after a successful import. Success is still shown only after `flushStorage()` confirms the write.
- Not changed (limitation): single-value fields (`name`, `partnerName`, `weddingDate`, `region`, `budget`) keep the device value when it is set; `region` defaults to `TP.HCM`, so a backup's region is never taken in Merge. Other lists (`guests`, `votes`, `diary`, `posts`, …) keep the older content-based de-duplication: an item edited on one side appears twice rather than being lost.

Validation added to `parseBackup` (missing or `null` = no data; otherwise must have the right type or the whole file is rejected before anything is written): `schedule`, `invites`, `myVendors` must be lists of objects, `schedule` entries need a `d` string; `bookmarks`, `tags` lists of strings or numbers; `vstatus`, `taste` objects. `myVendors: null` is now accepted like the other groups (it was rejected before).

### Files

- `src/backup.js`: `mergeStateReport` (new; returns `{ state, conflicts }`), `mergeState` (now a wrapper, same signature), `describeConflicts`, `RECORD_LISTS` / `VALUE_LISTS` / `VALUE_MAPS`, validation, `applyBackup` returns `{ ok: true, conflicts }`.
- `src/pages/Backup.jsx`: shows the conflict dialog after a successful merge; preview text now says what Merge does. No layout change.
- `tests/unit/backupmerge.unit.mjs`: new, 19 tests. `package.json` `test:unit` now includes it.
- `tests/unit/backup.unit.mjs`: the vendor merge test now expects both copies (`['TEST-Trên máy', 'TEST-Trong tệp', 'TEST-Mới']`, ids `mv-1`, `mv-1-2`, `mv-2`). This is the deliberate semantics change above, not a weaker assertion: the old expectation encoded the data loss.
- `tests/backup.spec.js`: 1 new Playwright test (UI merge with conflicts; checks stored data, the dialog text and the Lịch trình page after reload).

### Tests (all assert the stored data read back from storage)

Each of the 12 brief cases is covered for every affected group: empty destination; populated destination + populated backup with different ids; same id identical; same id different (lists keep both, maps keep device + report); fresh id never collides with a later backup id; empty arrays and `null` both ways; missing optional fields and missing groups; wrong types rejected with storage untouched; repeated import ×3 byte-identical; legacy v1 without `schemaVersion`; Replace overwrites every group, removes side keys absent from the file, and is undoable; Merge keeps device side keys (theme); write failure on the state key and on the undo snapshot leaves storage unchanged and returns `ok: false`; Merge undo restores exact bytes; no AI key through import, merge or export; preview equals the stored result.

Found while testing: (1) `myVendors: null` was rejected; (2) the first fresh-id version could reuse an id that a later backup item already had. The Playwright test caught (2); both are fixed and have unit tests.

### Results

| Check | Result | Evidence |
|---|---|---|
| Focused unit (`backup` + `backupmerge`) | PASS 35/35 | console |
| Full unit | PASS 97/97, 0 skipped | `B-unit.log` |
| Lint | PASS 0 errors, 12 warnings (baseline) | `B-lint.log` |
| Relevant Playwright (backup, integrity, datasafety), before the id fix | 38 passed, 1 failed (the new test; real defect, fixed) | `B-pw-relevant.log` |
| Full Playwright (includes production build) | PASS 291/291 | `B-pw-full.log` |
| Build, `cap copy`, iOS P0 (Simulator) | PASS: build exit 0, cap copy exit 0, iOS P0 16 passed / 3 skipped / 0 failed + wipe 1/1 | `B-build.log`, `B-capcopy.log`, `B-ios-p0.log` |

No native code or storage layer changed (`storage.js`, `lifecycle.js` untouched). Import through the iOS file picker is not covered by XCUITest; the merge logic is plain JavaScript and runs the same in the WebView.
