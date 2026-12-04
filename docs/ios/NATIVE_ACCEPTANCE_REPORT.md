# Native Acceptance Report — Wedding Plan iOS

Date: 2026-11-14 (Simulator session 17:46–18:13)
Final gate: **PARTIAL** (see J)

> Scope note: this report covers the build `App.app` built **2026-11-14 13:05:16**
> (binary sha1 `e9255e9a152f57c67d49b39fa2cf7bb09dc4b5ee`, bundled `public/index.html` sha `72af2102…`,
> identical to `ios/App/App/public` at HEAD `75d1d37` + working tree at that time).
> It does **not** cover the draft/save and keyboard changes another session was making in
> `Me.jsx`, `store.jsx`, `backup.js`, `index.css`, `App.jsx` and `AppUITests.swift` during this run.
> No rebuild, `npm run build` or `cap sync` was done for this report.

Evidence levels used throughout:

- **Code call verified**: the call site and guard were read in source.
- **Native bridge invocation verified**: a native-side record shows the plugin method ran.
- **Physical sensation verified**: a person felt it on a real iPhone.

## A. Environment

| Item | Value |
|---|---|
| Repo | HEAD `75d1d37`; working tree dirty, with other-session edits in progress (33 entries at start, 41 at end). Not touched. |
| Xcode | 27.2 (27B52), iOS 27.2 simulator runtime |
| Bundle ID | `com.weddingplan.app`, version 1.0 (1) — unchanged |
| Physical iPhone | **None connected** (`devicectl` lists simulators only) |
| Test harness | Scratch copy of `ios/App` outside the repo, with a scratch-only `AcceptanceUITests` class. The repo's `AppUITests.swift` was not used or changed. The scratch runner tested the exact 13:05 `App.app`. |
| Regression suites | Not rerun (no code change). The 3 XCUITest rounds were not rerun. |

| Device | UDID | Runtime | Used for |
|---|---|---|---|
| iPhone 17 Simulator | 485A8808-C46F-4EB0-8483-C14BB4882399 | iOS 27.2 | Launch, orientation, Home/Prep/RSVP, keyboard |
| iPad Air 11-inch (M4) Simulator | C414A3EC-9340-42EB-9512-558E214C122C | iOS 27.2 | Orientation, layout, keyboard (hardware keyboard only) |
| Physical iPhone | — | — | NOT AVAILABLE |

## B. Launch (iPhone Simulator)

The test recorded 5 app cold launches and 3 Settings.app control launches on video (`launch.mp4`, 909 frames).

| Check | Result |
|---|---|
| Black frame on cold launch | **Reproduced 5/5.** There is a fully black run of about 0.3–1.2 s (21–30 frames) **before** app content. The launch-screen image never appears, and the frame goes straight from black to web content. |
| Capture artifact? | **No.** The 3 Settings control launches in the same recording have no black run. |
| Root cause | See D-1: iOS rejects the launch storyboard and shows a black placeholder. |
| Status bar | Dark text on light background, readable. |
| Safe areas (iPhone portrait) | Header clears the Dynamic Island. Tab bar clears the home indicator. |
| Layout jump after launch | None seen in screenshots. |

## C. Orientation

| Device | Result |
|---|---|
| iPhone | **PASS.** The window stays 402×874 through landscapeLeft, landscapeRight and portraitUpsideDown, including with the keyboard open on the guest field. The typed value is kept. |
| iPad | **PASS, with a layout defect.** The window rotates 820×1180 ↔ 1180×820, so there is no unintended portrait lock. Home, Chuẩn bị, Của tôi, Ngân sách and Danh sách khách were checked in portrait and landscape. There is no clipping, no duplicate navigation, and no data loss on rotation. **The landscape header overlaps the status bar (D-4).** |

## D. Task completion and persistence (iPhone Simulator, test data only)

| Flow | Steps | Result |
|---|---|---|
| Home task | Complete "Tham quan và so sánh nhà hàng tiệc cưới" on Home → shown done on Prep → background/resume → terminate/relaunch | **PASS** |
| Prep task | Stage 3 "Mua nhẫn cưới": complete → uncheck → complete. Then background/resume and terminate/relaunch | **PASS** |
| RSVP (Tools → Danh sách khách) | "Khách thử A": confirm → unconfirm → confirm. "Khách thử B" stays unchanged. Then background/resume and terminate/relaunch | **PASS** |

Test data was seeded into the app container prefs. After the run, the prefs file was restored byte-identical to the pre-test backup, and the Simulator's cfprefsd was restarted so the app reads the restored file. The final screenshot shows the empty first-run state. No `pc-backup-prev` or test keys remain.

## E. iPad

| Area | Portrait | Landscape |
|---|---|---|
| Home / sidebar navigation | OK | Header overlaps status bar (D-4) |
| Wedding form (Của tôi) | Lưu reachable | Lưu reachable |
| Guests | OK | OK |
| Budget | OK | OK |
| Software keyboard | NOT VERIFIED: the Simulator uses a hardware keyboard (keyboard frame height 0) | NOT VERIFIED |
| Leaving the form unsaved | Form closes and the typed draft is lost (D-3) | — |

Note: the iPad seed did not reach the running app (cfprefsd cache), so the iPad screens show the empty first-run state. That does not change the layout findings.

## F. Haptics and Reduced Motion

There are exactly three `tapLight()` call sites. `tapLight()` returns early when `!isNative() || prefers-reduced-motion: reduce`, and otherwise calls `Haptics.impact({ style: Light })`.

| Action | Code call | Native bridge invocation | Reduced Motion check | State-transition check | Physical sensation |
|---|---|---|---|---|---|
| Home task → done (`Home.jsx:31`) | Verified: fires only when `!s.done[k]` | NOT VERIFIED | Code verified (guard in `tapLight`). Not verified on device. | UI flow verified (complete / tap heading / reopen) | NOT VERIFIED |
| Prep task → done (`Prep.jsx:30`) | Verified: fires only on the transition to done; not on uncheck, open, expand or tapping the heading | NOT VERIFIED | Same | UI flow verified | NOT VERIFIED |
| RSVP → confirmed (`Tools.jsx:79`) | Verified: fires only when `!g.ok`; not on unconfirm | NOT VERIFIED | Same | UI flow verified | NOT VERIFIED |

Why the bridge is not verified:

- The Simulator logs `UIKBFeedbackGenerator … Haptics: unsupported`.
- Capacitor's `CAPLog` "To Native" lines did not appear in `simctl launch --console` or in the unified log during the taps.

So no native-side record of `Haptics.impact` could be obtained. A Reduced Motion run on the Simulator would be just as unobservable, so it was not run, and the setting was left untouched.

## G. Black flash — root cause (physical device NOT VERIFIED)

D-1 has a concrete root cause:

1. `LaunchScreen.storyboard` shows one `UIImageView` with image `Splash`, on background `#faf8f7`.
2. `Splash.imageset` holds 3 identical 2732×2732 PNGs: white, with a small faint logo.
3. The splashboardd log (2026-11-14 11:52:48) says:
   `Error generating launch image for com.weddingplan.app: XBLaunchStoryboardErrorDomain code 6 "Estimated size (29900800) is over limit (25000000)"`
   then `has a bad launch image until it is updated`.
4. Every later launch logs `Snapshot generation request … rejected due to the app being denylisted`.
5. The app's SplashBoard snapshot folder is empty, so iOS draws a black placeholder during the zoom-from-icon launch.

This happens on the Simulator. Whether a physical device shows the same thing is NOT VERIFIED, but the limit is enforced by SplashBoard on device as well.

**Proposed fix (not applied; needs approval and a rebuild):**

- **Recommended:** downscale the `Splash` PNGs, for example to 2048×2048 or smaller, so the estimated decoded size falls below 25 MB. The design stays the same.
- **Alternative (design change):** replace the image view with a plain `#faf8f7` view.

After either fix:

1. Delete the app (or bump the build number) so iOS clears the denylist.
2. Re-verify on the Simulator and on a device.

### G.1 D-1 fix applied (approved 2026-11-14) — verified on iPhone 17 Simulator

| Item | Before | After |
|---|---|---|
| Files | `Splash.imageset/splash-2732x2732.png` (3x), `-1.png` (2x), `-2.png` (1x): 3 byte-identical copies | Same 3 files, same names, resized in place. `Contents.json` and storyboard unchanged. |
| Pixel size | 2732 × 2732, RGB, no alpha | 2048 × 2048, RGB, no alpha |
| File size | 41,273 B each | 72,039 B each |
| Decoded RGBA estimate | 2732² × 4 = 29,855,296 B (SplashBoard reported 29,900,800 > 25,000,000) | 2048² × 4 = 16,777,216 B = 16.0 MiB, under the limit |
| Visual check (both scaled to 683², Lanczos) | — | Mean abs diff ≈ 0.001 per channel, max 3/255. Logo bounding box fraction identical (0.4707–0.5293). Corners pure white. |
| Other references | Only `LaunchScreen.storyboard` (`image="Splash"`, `scaleAspectFill`, background `#faf8f7`) | Unchanged. `scaleAspectFill` scales to the screen, so on-screen composition is the same. |

- Originals are in git HEAD (`75d1d37`, asset files were unmodified) and in the session scratchpad `splash-orig/`.
- The file names still say "2732x2732". They were kept to avoid editing `Contents.json` (cosmetic only).
#### G.2 Simulator verification (2026-11-14, 19:16–19:23, iPhone 17, iOS 27.2)

Build under test: the other session's integrated build, `ios/DerivedData/Build/Products/Debug-iphonesimulator/App.app` (built 19:10:52, `App` sha1 `19f8608d…`, compiled `Assets.car` has Splash 2048×2048, CFBundleVersion `1`, bundle ID `com.weddingplan.app`).

The first check failed, for two reasons unrelated to the fix. Both were isolated with probe builds:

| Probe | Bundle ID | Splash in `Assets.car` | SplashBoard result |
|---|---|---|---|
| v0: final build, re-signed | `com.weddingplan.d1probe` (fresh) | 2048² | Generation complete (light and dark) |
| v3 control: final build with the original PNGs | `com.weddingplan.d1probe3` (fresh) | 2732² | `Estimated size (29900800) is over limit (25000000)`, then "bad launch image" |
| Final build, re-signed, real ID, before the daemon restart | `com.weddingplan.app` | 2048² | Still `29900800 over limit` |
| Same, after restarting the Simulator's `com.apple.splashboard` daemon | `com.weddingplan.app` | 2048² | Generation complete (light and dark) |

Conclusions:

1. **The root cause in G is confirmed.** It is the 2732² image, and the 2048² resize removes the error. The control (identical bundle, original PNGs) reproduces it, and the resized bundle does not.
2. **Simulator artifact 1, a stale cache.** The long-running `splashboardd` kept reporting the old 29,900,800 estimate for `com.weddingplan.app` after the assets changed. Uninstalling or bumping the build did not clear it; restarting the daemon did. On a device, a new build installed over an old one may hit the same cache until a reboot. Item 1 of the physical-iPhone checklist covers this.
3. **Simulator artifact 2, a broken signature on the integrated build.** The integrated build in DerivedData has no `_CodeSignature` directory. `codesign --verify` reports "code has no resources but signature indicates they must be present". SplashBoard then rejects the launch storyboard with `Security error -67056` and denylists the app. That caused the failure at 19:13:49. The verified install is a byte-for-byte copy of that build, ad-hoc re-signed in the scratchpad, with Info.plist and contents unchanged. **The other session should rebuild or re-sign before using that product again.**
4. Probes v1 (`UIUserInterfaceStyle=Light`) and v2 (no image in the storyboard) also generated cleanly. Neither change is needed.

5 cold launches (each one: terminate, then launch), filmed with `simctl io recordVideo`, 19:22:41–19:23:11:

| Check | Before fix (19:14, denylisted) | After fix (19:22) |
|---|---|---|
| SplashBoard errors (denylist, bad launch image, size estimate, security) | Every launch denylisted | **0** |
| `ffmpeg blackdetect` (pixel threshold 0.10, 10 ms minimum) | 5 black runs of 0.36–0.71 s, one per app launch | **none** |
| Darkest frame (mean luma, YAVG) | 16 | 118.5 |
| Visual | Black placeholder during the zoom | Light `#faf8f7` splash with a centred logo during the zoom, then the app (frame strip checked). The look matches the original design. |

Evidence is in the session scratchpad `d1/`: `launch.mp4` (before) and, under `probe4/`, `launch5.mp4`, `launches.txt` and `frames/strip.png`.

**Simulator end state:**

- `com.weddingplan.app` is the re-signed copy of the integrated build, fresh install, with the app's own empty state.
- All probe apps are uninstalled.
- The other session's `AppUITests` runner is still installed and was not touched.

**Physical device: NOT VERIFIED** (no device available).

## H. Keyboard and safe area (iPhone Simulator)

| Form | Result |
|---|---|
| Wedding form (Của tôi) | Keyboard top y=590; Lưu at y≈736, so Lưu is **under the keyboard** and the tab bar is covered too. XCUITest `isHittable` misreports `true`. The user must dismiss the keyboard or scroll to reach Lưu (D-2). |
| Wedding form draft on leaving | Not verifiable on iPhone: the tab bar is under the keyboard, so the test could not leave. On iPad, leaving the tab closes the form and the draft is lost (D-3). |
| Guest form | Input and Thêm stay above the keyboard (Thêm y=319). The added guest persists after relaunch. **PASS** |
| Explore search | The field stays visible above the keyboard. **PASS** |
| Search typed text | Typing "Hà Nội" through XCUITest produced "HàNội" (D-5). The cause is unconfirmed. |
| Notes (Nhật ký chung) | NOT REACHED: the test could not navigate while the keyboard covered the tab bar. |

## I. Defect triage

| ID | Observation | Reproducible | Severity | Root cause | Proposed fix |
|---|---|---|---|---|---|
| D-1 | Black screen for about 0.3–1.2 s on every cold launch | Yes, 5/5 (Simulator; Settings control is clean) | P2 | The Splash imageset (2732² PNGs) makes the estimated launch image 29.9 MB, over SplashBoard's 25 MB limit. The app is denylisted, so iOS shows a black placeholder. | Downscale the Splash PNGs to 2048² (keeps the design). **Fixed on the Simulator (G.1/G.2): 0/5 black launches.** Physical device NOT VERIFIED. |
| D-4 | iPad landscape (width ≥901 px): the header heart icon overlaps the status-bar wifi/battery, and the sidebar brand sits right under the clock | Yes (iPad Air 11 Simulator, landscape) | P2 | `env(safe-area-inset-top)` is applied to `.top` only inside `@media (max-width:900px)` (`src/index.css`). The `min-width:901px` rule and `.side` have no top inset. | Add `padding-top: calc(… + env(safe-area-inset-top))` to `.top` and `.side` for ≥901 px. **Not applied:** `index.css` is being edited by another session. |
| D-2 | iPhone wedding form: Lưu and the tab bar are hidden under the keyboard | Yes | P3 | Keyboard resize mode is `body`, and the form's action row sits below the visible area. Nothing scrolls the focused form's action row into view. | Keep Lưu visible above the keyboard (sticky action row or scroll-into-view). Belongs to the other session's draft/keyboard work. |
| D-3 | Leaving Của tôi with the form open closes it and loses typed text | Yes (iPad) | P3 (backlog) | Draft recovery is not implemented in the 13:05 build. | Already in progress in the other session's draft/save work. |
| D-5 | Search typed "Hà Nội" became "HàNội" | Seen once, via XCUITest only | P3, unconfirmed | Unknown: it may be the XCUITest `typeText` path with a controlled input. The source (`Explore.jsx` `upd('q', …)` via URLSearchParams) does not strip spaces. | Re-check by hand on a device before acting. |

Under the brief's rules, nothing was fixed: D-1 needs splash approval, and D-2 to D-4 are in files owned by an active session.

Follow-up from the other session (18:14, its claim, not verified here):

- D-4 is fixed in the working tree's `index.css`.
- D-2 is addressed with a sticky form action row plus geometry-based XCUITest asserts.
- D-3 is addressed with a persisted draft key `pc-draft-info`.

All three must be re-verified on a build that includes them. The other session reports that its ios-p0 XCUITest rounds and its iPad landscape test pass on its build; this session did not re-run them. D-1 is fixed on the Simulator (G.2).

## I.1 Draft data safety (`pc-draft-info`)

Audit of the working tree at 18:20 (`src/draft.js`, `src/pages/Me.jsx`, `src/backup.js`, `src/storage.js`). These files belong to the other session's in-progress work. I read them and did not change them.

| Topic | Finding |
|---|---|
| Content | `{ v: 1, at, data: { name, weddingDate, region, budget } }`. **The name is personal data.** No guests, phone or email. |
| Written / read | `Me.jsx`: written on each edit while the form differs from the saved plan, cleared when the form equals the plan, cleared on Huỷ and after a successful Lưu. Read once when the form opens. Corrupt or wrong-version drafts are removed. |
| Storage | Same storage layer as the plan (`readRaw`/`writeJSON`): native Capacitor Preferences on iOS, localStorage on the web. It never writes the plan state. On native, if the store fails, draft writes are refused (no silent temporary fallback). |
| Export | Excluded: the backup is built from `DATA_KEYS` only, and the draft key is not in it. No other path serializes it: the undo snapshot copies `DATA_KEYS` only, and the plan state has no draft field. |
| Import | `parseBackup` keeps `DATA_KEYS` only, so a backup (including legacy v1) carrying `pc-draft-info` cannot restore a draft. Import and undo do not write or alter the draft key. |
| Wipe | `WIPE_KEYS` includes the draft key. `wipeAllData`/`clearAppData` remove it from the native store and from the WebView copy, then check it is gone. |
| AI keys / undo snapshot | Unchanged: AI keys are never exported or imported, and are kept by wipe (removed only by `clearAi`). The undo snapshot is removed by wipe and after a successful undo. |
| Backup format | `BACKUP_VERSION` still 1, and the legacy v1 fixture still imports. |

Tests:

- Existing `tests/unit/draft.unit.mjs`, from the other session, covers export exclusion, wipe and native persistence.
- New `tests/unit/draftsafety.unit.mjs` (5 tests) covers:
  - export: no draft, no AI key, plan data present;
  - a v1 legacy backup with a forged draft key: no draft restored;
  - import: does not modify the local draft, does not put it in the undo snapshot, plan data round-trips, AI key untouched;
  - undo: never creates a draft;
  - wipe: removes the draft and undo snapshot, keeps the AI key.
- **Result: all unit tests 72/72 pass** (`node --test tests/unit/*.unit.mjs`).
- The other session added the new file to `package.json` `test:unit`. A re-run at 19:24 passed again, 72/72.

**Policy decided (owner, 2026-11-14, about 20:45; replaces the earlier "keep" choice recorded in commit 8fd02f2):**

- A **successful** JSON import (replace or merge) or undo-import clears `pc-draft-info`, so the form never offers values from before the import.
- A **failed** import keeps both the draft and the old plan data.
- Wipe still clears the draft.
- Implemented in `src/backup.js`: `removeRaw(INFO_DRAFT_KEY)` on the success path of `applyBackup` and `undoImport`.
- `draftsafety.unit.mjs` now has 7 tests: replace and merge clear the draft, a failed import keeps it, and undo clears a draft typed after the import.
- Results: `test:unit` 74/74; Playwright `draft.spec.js` + `backup.spec.js` 20/20; full Playwright 274/274.
- The import/undo UI reloads the page 600 ms after success, so an open Của tôi form cannot write the old draft back.
- **Native build:** included in round 5 (20:48:50, after the 20:45:47 edit). ios-p0 passed on it (the other session's run).

Bundle ID note: the acceptance brief quoted `app.weddingplan.p7k3x2`, but the project, the installed build and `capacitor.config.json` all use `com.weddingplan.app`. Nothing in the repo uses `p7k3x2`. Left unchanged.

## J. Final gate

**PARTIAL**

- Simulator acceptance passes for launch layout, iPhone portrait lock, iPad rotation, Home/Prep/RSVP completion and persistence, and the guest form.
- It is not PASS because:
  1. there is no physical iPhone, so the black flash on device, the haptic sensation and Reduced Motion on device are not verified;
  2. the native haptic bridge could not be observed on the Simulator;
  3. D-1 is fixed on the Simulator only. D-4 is reported fixed by the other session but was not independently verified here.
  4. The integrated DerivedData build has an invalid code signature (G.2, item 3). It must be rebuilt before further use.
  5. The draft-clear-on-import change (I.1) is in source, the web tests and the round-5 iOS build. The other session reports ios-p0 PASS on that build: 15 executed, 1 skipped, 0 failures; wipe 1/1. I verified here that the signature is valid, App sha1 is `17a3a6f5…` and the bundle was built after the `backup.js` edit. No iOS test drives the draft-clears-on-import path; it is covered by the unit and Playwright tests.

D-1 re-check on the round-4 build (App sha1 `684a5e96…`, 19:46:45, signature valid, used as-is with no daemon restart):

- Fresh install at 20:42:48: SplashBoard "generation complete" for light and dark, with 0 error lines.
- 5 filmed cold launches at 20:43:07–20:43:38: no black runs; darkest frame luma 118.6.
- Video: scratchpad `d1/r4/launch5.mp4`.

### Physical-iPhone checklist (to run before release)

1. Install the build on a real iPhone. Delete any old install first, then reboot the phone; per G.2, the SplashBoard daemon can cache the old denylist.
2. Do 5 cold launches (swipe the app away from the switcher each time) and film them. Note any black frame and how long it lasts. Do this before and after the D-1 fix.
3. With Reduced Motion **off**:
   - complete a Home task: one light tap;
   - uncheck it: no tap;
   - open Prep, expand a stage, tap a heading: no tap;
   - complete a Prep task: one tap;
   - confirm an RSVP: one tap;
   - unconfirm: none.
   In each case check that there is exactly one tap, never two.
4. Turn Reduced Motion **on** (Settings → Accessibility → Motion) and repeat step 3. There should be no taps at all.
5. Background and resume, then force-quit and relaunch. All completed and confirmed states must persist.
6. Open the wedding form with the software keyboard and check whether Lưu can be reached without dismissing the keyboard (D-2).
7. On an iPad if available: in landscape, check the header against the status bar (D-4) and type into forms with the on-screen keyboard.
8. Delete test guests and tasks afterwards. Use no real guest data.

Evidence (outside the repo, session scratchpad `acc/ev/`): `launch.mp4`, `splash.log`, `splash-history.log`, `*.xcresult`, test logs, `att-*` screenshot exports, `prefs-before.plist`, `prefs-after.plist`, `after-restore2.png`.
