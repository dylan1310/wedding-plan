# Plan Cưới — MVP release readiness

Date: 2026-11-16 · Branch `master` · HEAD `05ad3b0` · Bundle ID `com.weddingplan.app` (unchanged)

Status words: **PASS** = ran, all green. **PARTIAL** = ran, some parts not covered. **NOT VERIFIED** = not run. **FAIL** = ran, failed.
Feature status: **WORKING**, **PARTIAL**, **BROKEN**, **MISSING**, **NOT APPLICABLE**.

Evidence logs are in the session scratchpad folder `final/` (not in the repo). Earlier detail: `docs/QUALITY_AND_DATA_INTEGRITY_REPORT.md` (sections 1–11), `docs/ios/*`.

## A. Executive summary

Plan Cưới is a private, local-first wedding planner (React 19 + Vite 8, Capacitor 8 iOS). Data stays on the device; transfer between devices is manual JSON export/import. No backend, accounts, cloud sync or online RSVP, and the UI does not claim them.

**Recommended MVP scope**: the 15 modules in section B as they are now. No new modules. Hỏi Hoa stays in: it answers from local data without a key; AI providers are optional with the couple's own key.

**Release verdict: NOT READY.**

No known code defect blocks private use. The P1 Backup Merge defect is fixed and verified on web and in unit tests. Two gates are still open:

1. **The Backup Merge fix is not committed.** It needs the owner's separate approval. Until it is committed, HEAD `05ad3b0` still has the P1 defect.
2. **Nothing has run on a physical iPhone.** For an internal build that the couple uses with real data, a short smoke test on their own phone is the minimum. The checklist is in section E.

When both pass, the verdict becomes **INTERNAL MVP READY**. TestFlight and App Store need more work (section E).

Main blockers: the two gates above. No open P0. No open P1 code defect.

## B. Feature readiness matrix

| # | Module | Status | Evidence | Known limitations | Required action |
|---|---|---|---|---|---|
| 1 | Wedding profile (Thông tin cưới) | WORKING | Playwright `journeys` "wedding info persists after reload"; `draft.spec.js` 9 tests; XCUITest `testNamePersistsAfterRestart`, `…BackgroundWithoutWait` | Optional fields may stay empty; Home shows a prompt instead of a date | none |
| 2 | Home dashboard | WORKING | `journeys`, `integrity` (no fabricated numbers), XCUITest launch | Home does not list upcoming appointments; the Lịch trình page does | none (P2) |
| 3 | Countdown | WORKING | `Home.jsx` uses `weddingDate` only; hidden when no date; "Hôm nay" / "đã qua" states | none | none |
| 4 | Tasks and preparation | WORKING | `tasks.spec.js` 4 tests (create, edit title/due/priority, complete, delete + undo, persist); XCUITest `testPrepTaskCompletePersists` | none found | none |
| 5 | Schedule and appointments (Lịch trình) | PARTIAL | `journeys` "schedule delete is labelled and can be undone"; new merge tests | **No edit**: change = delete + re-add. Date only, no time, although the Home/Me link subtitle says "Mốc giờ trong ngày cưới". Not tested natively. | P2: document; optional copy fix |
| 6 | Budget | PARTIAL | `journeys` "budget totals and spending persist", "no NaN"; `layout.spec.js` | One "actual spent" amount per category, not individual expense lines. Totals, over-budget warnings and empty states are correct. | none for MVP (P2) |
| 7 | Guest management | WORKING | `guests.spec.js` 6 tests (add, edit, side, search, filters, delete + undo, legacy records); `journeys` | Groups are the three sides (Nhà trai / Nhà gái / Chung); seating page exists | none |
| 8 | Manual RSVP | WORKING | `guests.spec.js`, `journeys` RSVP; XCUITest `testGuestRsvpPersists`; `integrity` (no online-RSVP promise on 7 pages) | Manual only, stated in the UI | none |
| 9 | Vendor management | WORKING | `integrity.spec.js` (my vendors add / validate / edit / status / delete + undo / persist; reference list labelled unverified, no rating/price); backup unit tests | Reference list (18 names) is unverified; labelled as such | none |
| 10 | Notes / journal (Nhật ký) | WORKING | `journeys` "diary entry can be edited and deleted with in-app confirm" | none found | none |
| 11 | Explore and vendor discovery | WORKING | `integrity` (Explore, detail, Compare, Favorites); `journeys` favorites | Cẩm nang articles are titles with a "to be added" placeholder | P2: document |
| 12 | JSON export / import | WORKING (web, Simulator export) | `backup.spec.js` 12; `backup.unit.mjs` 16; `backupmerge.unit.mjs` 19; `datasafety`; XCUITest export ×3 | Merge fix **uncommitted**; iOS import through the file picker not covered natively | commit approval; device smoke |
| 13 | Draft recovery and deletion safety | WORKING | `draft.spec.js` 9; `draftsafety.unit.mjs`; `datasafety.spec.js`; XCUITest `testInfoDraftSurvivesTerminate`, `testWipeRemovesUndoSnapshot` | none found | none |
| 14 | Settings and local data deletion | WORKING | `integrity` Profile tests (named for what it does, lists what is deleted, cancel keeps data, accept wipes data + AI key); XCUITest `testPermanentDeleteRemovesKeychainKey` | none found | none |
| 15 | AI (Hỏi Hoa, AI tools) | PARTIAL | `journeys` connection tests with mocked provider; key masking; disconnect; XCUITest keychain survive/delete (Simulator) | Real provider calls not verified (fake keys only, by rule). Model ids unverified (F-15). On web the key is in `localStorage` (F-14). Offline answer "hôm nay" never lists today's appointments (reads `e.date`, the field is `d`); "đã chi" answers from vendor picks, not the Budget amounts. | P2: 2-line fix recommended, needs approval |

## C. Data integrity

**Storage** (unchanged in this task; see `docs/ios/IOS_DATA_SAFETY_REPORT.md`, `IOS_P0_COMMIT_AUDIT.md`): one state key; on iOS native Preferences storage, loaded before render. A failed synchronous write leaves the in-memory state unchanged; an asynchronous native write failure is shown to the user, not redirected to temporary storage (`store.jsx`, `onWriteStatus`). Corrupt stored data is kept aside, not deleted (`datasafety.spec.js`).

**Backup / restore**
- Export: `version: 1`, the AI key (`pc-ai`) never included (unit + Playwright + XCUITest file checks).
- Import: file checked for size, JSON, app id, version, required data and field types **before** anything is written. A rejected file changes nothing.
- Apply: undo snapshot first (abort if it cannot be written), then an "import in progress" flag, then the data; any write error restores the previous values. Success is shown only after `flushStorage()` confirms. Undo removes the snapshot only after the restored data is flushed.
- Replace: verified separately (unit test 11 + Playwright confirm/dismiss/undo).
- **Merge**: was P1 (silently dropped incoming schedule, invites, vendor status, bookmarks, tags and preferences). Fixed. Per-group semantics are in `docs/QUALITY_AND_DATA_INTEGRITY_REPORT.md` section 11. In short: lists with ids are united by id and keep both copies on a same-id conflict; value lists are united; maps add missing keys and keep the device value on conflict. Every conflict is shown to the user before reload. Repeated imports are idempotent. Remaining limitations: single-value fields keep the device value in Merge (region is never taken from the file), and older lists de-duplicate by content.

**Draft and deletion safety**: draft stored separately, survives navigation, reload and app termination (Simulator); cleared only after a confirmed save, a successful import or a successful undo. Permanent deletion removes the plan data, undo snapshot, drafts and the AI key, and asks for confirmation first; cancel keeps everything.

## D. Test evidence (this task, after the last code edit)

| Check | Result | Evidence |
|---|---|---|
| Unit (`npm run test:unit`, 7 files) | PASS 97/97, 0 failed, 0 skipped, exit 0 | `B-unit.log` |
| Lint (`npm run lint`, oxlint) | PASS 0 errors, 12 warnings (same as baseline), exit 0 | `B-lint.log` |
| Playwright full (`npx playwright test`, builds first) | PASS 291/291, 0 failed, 0 skipped, `retries: 0`, exit 0 | `B-pw-full.log` |
| Playwright backup + integrity + datasafety (before the id-collision fix) | 38 passed, 1 failed (real defect, fixed, then covered by the full run) | `B-pw-relevant.log` |
| Production build | PASS, exit 0 | `B-build.log` |
| `npx cap copy ios` | PASS, exit 0; `dist/index.html` = `ios/App/App/public/index.html` (sha1 `e09133e7a136…`) | `B-capcopy.log` |
| iOS Simulator P0 (`scripts/ios-p0.sh`) | PASS (iPhone 17 Simulator, 09:39–09:50): 19 executed, 16 passed, 3 skipped by design, 0 failed; seeded wipe test 1/1; exported file checks ok (app id, version 1, state present, no AI key) | `B-ios-p0.log` |
| Physical iPhone | NOT VERIFIED (no device used in this task) | n/a |

iOS Simulator coverage by XCUITest: install and launch, tab navigation, persistence after terminate and after background, task completion, guest RSVP, wedding-info draft across navigation and termination, export (share sheet, saved to Files, cancelled), local data deletion including the undo snapshot and the Keychain key, AI key across restart (Simulator Keychain), portrait lock, iPad layout. **Not covered natively**: import through the iOS file picker, schedule persistence, keyboard and safe-area with the on-screen keyboard (covered only by the Playwright phone layout test). These run the same JavaScript as the web tests, but that is not proof on iOS.

Simulator results do not prove physical-device behaviour.

## E. Release requirements

### Internal / private install (couple's own iPhone)

Configuration checked: Bundle ID `com.weddingplan.app` in `project.pbxproj`, `capacitor.config.json` and the built `Info.plist`; display name "Plan Cưới"; app icon present (single 1024 px `AppIcon-512@2x.png`); `LaunchScreen` storyboard unchanged; `MARKETING_VERSION` 1.0, build 1; permissions: camera and photo library, both used by the optional AI photo attachment and explained in Vietnamese; no API keys or secrets in `src/` or `dist/` (scan for `sk-…`, `AIza…`, `TESTKEY`: none).

Still needed:
1. Owner approval to commit the Backup Merge fix.
2. Signing: `CODE_SIGN_STYLE = Automatic`, **no `DEVELOPMENT_TEAM` set**. Installing on a phone needs a team selected in Xcode (a free Apple ID works, but the app stops opening after 7 days; a paid account lasts a year). Not changed in this task.
3. Smoke test on the couple's iPhone, about 20 minutes:
   - cold launch (watch for a black flash);
   - enter wedding info, force-quit, reopen;
   - add a task, a guest with RSVP and an appointment, then background, resume and force-quit;
   - export to Files, then import the same file in Merge and Replace;
   - delete all data, with cancel and with confirm;
   - typing with the on-screen keyboard on Thông tin cưới and Khách;
   - optional: AI key survives a restart.
4. Before relying on it with real data: export a backup and keep it off the phone.

### TestFlight

All of the above, plus: a paid Apple Developer Program membership; App Store Connect app record for `com.weddingplan.app`; distribution signing (Release archive); export-compliance answer (`ITSAppUsesNonExemptEncryption` is not set in `Info.plist`, so App Store Connect will ask on each upload); upload via Xcode or Transporter. Not started; signing and provisioning were not touched.

### App Store

All of the above, plus:
- an app privacy manifest (`PrivacyInfo.xcprivacy`) for the app target (none exists; Capacitor's own frameworks ship theirs) and the required-reason API declarations;
- privacy nutrition labels: no data collected by the developer, but AI features send user text and photos to the provider the user connects;
- privacy policy URL and support URL;
- screenshots for the required iPhone sizes (and iPad, if iPad stays enabled: the project supports iPad layouts);
- description and keywords in Vietnamese;
- review notes that explain AI needs the user's own key;
- an answer to whether the 18 unverified reference vendors and the placeholder articles are acceptable to App Review: they look unfinished. Not assessed further.

## F. Remaining issues

**P0**: none known.

**P1**
- Backup Merge fix uncommitted (gate, not a code defect).
- Physical-device smoke test not done (gate for internal use).

**P2** (documented, not fixed)
- Schedule has no edit and no time; the link subtitle says "Mốc giờ trong ngày cưới".
- Home shows no upcoming appointments.
- Budget tracks one amount per category, not individual expenses.
- Hỏi Hoa offline answers: "hôm nay" ignores today's appointments (`e.date` vs `d`, `AskHoa.jsx:47`); "đã chi" uses vendor picks instead of Budget amounts (`AskHoa.jsx:50`). Recommended fix is about 2 lines; needs approval.
- Merge keeps the device value for single fields; `region` from a backup is never used in Merge.
- Reference vendor list unverified (labelled); Cẩm nang articles are placeholders.
- AI: model ids unverified (F-15); web stores the AI key in `localStorage` (F-14). iOS uses Keychain.
- 12 lint warnings (pre-existing).
- `scripts/ios-p0.sh` has no `-resultBundlePath`.

**P3** (not to be done for MVP): cloud sync, accounts, online RSVP or shareable invitations, more AI features, themes, analytics.

## G. Final recommendation

- **Ready (by evidence)**: the core planning workflows on web and in the iOS Simulator; backup export and Replace; Merge after the fix; deletion and draft safety; no misleading cloud, account or online-RSVP claims; production build.
- **Not ready**: any release label until the Merge fix is committed (approval) and a smoke test passes on the couple's iPhone. Then: **INTERNAL MVP READY**.
- **Not ready, more work**: TestFlight (paid account, signing, export compliance) and App Store (privacy manifest, labels, policy, screenshots, metadata, reference-content decision).
- Do not add features before internal use. Collect the couple's real feedback first; the P2 list is the candidate backlog.

## Git

HEAD `05ad3b0` (approved commit, not pushed: no remote). This task's changes are **uncommitted**:

- `src/backup.js`: merge fix and validation. The file also holds another session's earlier draft-cleanup lines, left as they are.
- `src/pages/Backup.jsx`: conflict dialog and preview text.
- `package.json`: `test:unit` includes the new file.
- `tests/unit/backupmerge.unit.mjs`: new.
- `tests/unit/backup.unit.mjs`: vendor merge expectation.
- `tests/backup.spec.js`: new merge test.
- `docs/QUALITY_AND_DATA_INTEGRITY_REPORT.md`: section 11 and the Git note.
- `docs/MVP_RELEASE_READINESS.md`: this file.

Not from this task, left untouched: `docs/ios/APP_COMPLETION_REPORT.md`, `docs/ios/NATIVE_ACCEPTANCE_REPORT.md`, `ios/App/AppUITests/AppUITests.swift`, `src/index.css`, `src/couple.js`, `tests/unit/draftsafety.unit.mjs`.

Nothing was pushed, deployed, tagged or uploaded. Bundle ID, signing, entitlements and launch screen were not changed.

---

## Personalization — Phase 2.5 (appended 2026-11-18)

This section is added by the personalization work (Phases 2.1–2.5). Nothing above it was edited. It covers personalization only and does **not** by itself make the MVP ready for release: the earlier findings, release requirements and remaining issues above still apply.

Details: `docs/PERSONALIZATION_IMPLEMENTATION_REPORT.md` (what changed, 89-item and 52-item audits, icon inventory) and `docs/PERSONALIZATION_FINAL_QA_REPORT.md` (verification and independent QA).

### Code verification (web build, on the final tree)

| Check | Result |
|---|---|
| Unit (`npm run test:unit`) | 100/100 passed, exit 0 |
| Playwright full (`npx playwright test`) | 336/336 passed, exit 0 |
| Lint (`npm run lint`) | 0 errors, 12 warnings (baseline), exit 0 |
| Build (`npm run build`) | OK, exit 0 |
| `npx cap copy` | OK, exit 0 |
| Responsive scan (320, 390, 820, 1440 px × 8 routes) | 0 horizontal overflow; 0 touch targets under 44 px on touch viewports |

### Device verification (kept separate)

| Check | Result |
|---|---|
| iOS Simulator (iPhone 17), XCUITest | 7 tests passed across two runs: launch, tab navigation, task completion persists, sticky header accessibility, main-tab capture, guest RSVP persists, portrait lock. 3 failed because the Swift tests still look for the old placeholder "Tên của anh chị" (see blockers). The first run also had 3 failures caused by a Simulator system process crash (`AppIntentsLiveEntityService`); those passed on rerun except the placeholder one. |
| iOS Simulator, visual review of screenshots | Vietnamese diacritics render correctly; serif headings (New York) present; content clears status bar and tab bar |
| Launch / splash without black flash | NOT VERIFIED in this phase (no recording reviewed) |
| Keyboard on iOS | NOT VERIFIED natively in this phase |
| Physical iPhone | NOT VERIFIED (no device used) |

### Release gate — personalization

| Gate | Status | Note |
|---|---|---|
| Couple identity (`src/couple.js`) | PASS | Single source; neutral; no roles |
| Giấy & Mực visual language | PASS | Kept from 2.1–2.4; no regressions in scan |
| Home | PASS | H-5 banner and H-6 trimming deferred |
| Explore | PASS | Lucide category icons; unverified prices labelled or hidden (D-2) |
| Remaining modules | PARTIAL | 8 UX items deferred (H-5, M-4, M-5, P-3, P-4, P-5, N-1, A-1) |
| Profile card | PASS | 375/820/1280 without overflow |
| Icons | PASS | No interface emoji; 26 emoji remain as unused data in `src/data.js` |
| 89 copy items | PASS (72 PASS · 6 PARTIAL · 0 FAIL · 11 N/A) | PARTIAL rows keep neutral titles |
| UX checklist (brief: 45; checklist has 52 IDs) | PARTIAL (33 · 5 · 8 FAIL deferred · 5 N/A · 1 NOT VERIFIED) | N-1 diary draft recovery is P0 data safety |
| Guest labels (Nhóm 1 / Nhóm 2 / Chung) | PASS | Stored values and backup v1 unchanged |
| Backup wording ("Hai bạn") | PASS | One-line change only |
| Responsive | PASS | Pre-existing mid-word wrap of long guest names at 375–390 px |
| Unit / Playwright | PASS | 100/100 · 336/336 |
| Lint / build | PASS | 0 errors · OK |
| cap copy | PASS | |
| iOS Simulator | PARTIAL | 3 UI tests need the Swift placeholder updated by the iOS session |
| Independent QA | PASS (after one rework round) | task-verifier; iOS placeholder blocker noted |

### Open items from this phase

- **Code:** N-1 diary draft recovery (P0 data safety) and the 7 other deferred UX items; "location-terms" text mentions nearby vendors though the app has no geolocation; "Hoàn cảnh riêng" card waits for OQ-6; backups include `pc-partner`, `pc-email`, `pc-phone`, `pc-ref` (unchanged from HEAD, owner to decide); import clears an unsaved info draft (owner decision 2026-11-14, to confirm).
- **iOS Simulator:** `AppUITests.swift:86,95` look for "Tên của anh chị"; the app now shows "Tên của hai bạn". Owned by the iOS session.
- **Physical device:** nothing verified on a real iPhone.
- **Distribution:** unchanged from the sections above (signing, TestFlight, App Store requirements).
