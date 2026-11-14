# iOS Priority 1 — Interaction Foundation: Implementation Plan

Date: 2026-11-13
Status: **PLAN ONLY.** Nothing in this document has been implemented. Priority 1 must not start until:
1. Priority 0 Stage 4 verification has finished.
2. The Priority 0 audit has PASSED.
3. The owner explicitly approves Priority 1.

Method: read-only source inspection at HEAD `75d1d37` plus the uncommitted working tree. No build, test, lint or `cap sync` was run for this plan, and no device or Simulator was used for it. The one runtime artefact cited is a screenshot captured earlier by the P0 XCUITest run.

Labels used in the findings:
- **[GAP]** — a gap confirmed in the code.
- **[VERIFY]** — a possible issue that needs runtime verification.
- **[REC]** — a recommendation, not a defect.

---

## 1. Executive summary

The app is a Vite + React 19 single-page app inside a Capacitor 8 WKWebView. It has one responsive layout:
- On wide screens, the side nav is a sidebar.
- At 900 px wide or less, it becomes a fixed bottom tab bar.

Priority 0 made storage safe. The iOS shell itself is still the default Capacitor template:
- The **app icon and splash are Capacitor placeholders**.
- **No native plugin is called from JS**. Status Bar, Keyboard, App lifecycle and Haptics are installed but unused.
- **No lifecycle hook flushes pending native writes** when the app goes to the background.
- The **event popup appears on every cold launch**, and its "Hide for 1 week" button does not do what it says.
- The status bar style is likely wrong for the light background.

Highest-priority gaps, in order:
1. Writes not flushed when the app is backgrounded (P1.2, data reliability).
2. Event popup on every launch, with misleading "hide" buttons (P1.3; tests also depend on it).
3. Status bar contrast (P1.1).
4. Placeholder icon and splash (P1.3).
5. No stable accessibility identifiers for UI tests (P1.1; this blocks reliable verification of everything else).

Proposed order: **P1.1a (test identifiers) → P1.2 → P1.1 (rest) → P1.3 → P1.4**.

## 2. Current architecture

| Area | Implementation | Source |
|---|---|---|
| Boot | `initStorage()`, then `createRoot().render`. On a native storage failure, `StorageUnavailable` is rendered. | `src/main.jsx` |
| Storage | Synchronous in-memory cache over Capacitor Preferences. Writes are async and tracked; `flushStorage()` waits for them. Secrets are kept in the Keychain. | `src/storage.js:37-90` |
| State | One `Provider`. It runs `saveState` on every state change, from a passive effect. | `src/store.jsx:15-18` |
| Routing | `BrowserRouter`, about 100 routes, one `ErrorBoundary` around `<Routes>` only. | `src/App.jsx:76-178` |
| Navigation | 5-item `NAV` (side nav, which becomes the bottom tab bar), plus a 6-item horizontal `TABS` strip at the top. | `src/App.jsx:24-28,57-73` |
| Layout and CSS | One global stylesheet. Mobile rules apply at 900 px or less. Some safe-area rules exist. | `src/index.css` |
| Capacitor config | `contentInset: never`, `Keyboard.resize: body`, `StatusBar.style: DARK` | `capacitor.config.json` |
| Native project | Template `CAPBridgeViewController` with no custom Swift. Portrait and landscape are both enabled. | `ios/App/App/Info.plist` |

## 3. Findings (with source references)

### A. Navigation and interaction

- **A1 [GAP] Two navigation systems on mobile.**
  - The bottom tab bar (`NAV`) and the top `TABS` strip are both visible (`src/App.jsx:59-73`).
  - "Hỏi Hoa" appears in both, and the top strip mixes real features with fake-content pages (AI Studio, deals, shop).
  - This is inconsistent with iOS tab conventions.
- **A2 [GAP] Back navigation is ad hoc.**
  - Only `Crumb` components offer "‹ Quay lại", via `<a href="#">` calling `nav(-1)` (`src/pages/Pages2.jsx:10`, `src/pages/Pages3.jsx:11`).
  - Most pages have no back affordance.
  - The WKWebView edge-swipe-back gesture is not enabled: there is no `allowsBackForwardNavigationGestures` in the native project, and the template default is off.
  - On a cold launch `nav(-1)` has no history entry, so it does nothing.
- **A3 [GAP] Event popup is not an accessible dialog.**
  - The popup at `src/App.jsx:181-198` has no `role="dialog"`, no `aria-modal`, no focus move or trap, and no Escape handling.
  - Tapping the backdrop closes it.
- **A4 [GAP] Touch feedback.**
  - There is no `-webkit-tap-highlight-color`, `:active` style, `touch-action` or `user-select` rule (grep of `src/index.css`: no matches).
  - `@capacitor/haptics` is installed but never imported.
- **A5 [VERIFY] Input focus zoom.** `body` font-size is 14 px (`src/index.css:3`), and inputs inherit it (`.search input`, `src/index.css:24`). iOS Safari and WKWebView zoom the page when an input under 16 px gets focus. The viewport (`index.html`) does not prevent this, which is correct for accessibility, so the fix is a 16 px input font.
- **A6 [VERIFY] Keyboard over the fixed tab bar.**
  - `Keyboard.resize: body` together with `.side { position: fixed; bottom: 0 }` (`src/index.css:113`) can push the tab bar above the keyboard, or cover the focused field.
  - The Keyboard plugin is not used from JS, so there is no keyboard-open state.
- **A7 [GAP] Accessibility identifiers.**
  - UI tests locate elements by Vietnamese labels and by heuristics such as `links[...] || buttons[...]`, swipes and safe-area maths (`ios/App/AppUITests/AppUITests.swift:21-130`).
  - Only about 9 `data-testid` attributes exist in `src`, and `aria-label` is sparse: 0 in `Calc.jsx`, `Docs.jsx`, `Misc.jsx` and `More.jsx`.
  - This is the root of the earlier "tab-bar mis-tap" and query problems.
- **A8 [REC] Touch targets.** A 44 px minimum is already applied broadly (`src/index.css:150-174`). Remaining risk is inline-styled buttons that are not covered by these selectors. Audit them at runtime.

### B. App lifecycle

- **B1 [GAP] Pending native writes are not flushed on background.**
  - `writeRaw` updates the cache and fires an async `Preferences.set`.
  - `flushStorage()` exists, but only the backup and wipe flows call it.
  - There is no `appStateChange`, `pause`, `visibilitychange` or `pagehide` listener anywhere in `src` (grep: no matches).
  - If iOS suspends or kills the app right after an edit, the last write may be lost.
  - The XCUITest `testNamePersistsAfterRestart` needs `sleep(2)` "chờ ghi native" (`AppUITests.swift:51-52`), which shows the problem.
- **B2 [GAP] No resume handling.** Nothing re-checks write failures or state when the app returns to the foreground.
- **B3 [GAP] The ErrorBoundary covers routes only.** A render error in the shell (top bar, `DataNotice`, popup) still blanks the app. This is P0 residual risk #2, carried over.
- **B4 [VERIFY] Cold-launch blank time.**
  - Render waits for `initStorage()`, which dynamically imports `@capacitor/core` and reads every Preferences key one by one (`src/storage.js:45-47`).
  - Nothing is shown before React mounts, so the user sees a blank or splash screen.
  - The same async boot caused the P0 Playwright race.
- **B5 [REC] State restoration.** The route is not restored after the process is killed. The app always opens on `/`. That is acceptable, but it should be a deliberate decision.

### C. Native iOS experience

- **C1 [GAP] Placeholder app icon.** `AppIcon.appiconset/AppIcon-512@2x.png` is the stock Capacitor logo: a blue "X" on a grid.
- **C2 [GAP] Placeholder splash.**
  - The three `Splash.imageset/splash-2732x2732*.png` files are byte-identical (41,273 bytes each), and each shows the small Capacitor logo on white.
  - `capacitor.config.json` sets the background to `#fff7f9`, which does not match the white splash.
- **C3 [VERIFY, high likelihood] Status bar contrast.**
  - `StatusBar.style: DARK` means light text for dark backgrounds in the Capacitor plugin, but the app background is light.
  - The P0 screenshot `export-after-save.png` shows no visible time or battery in the status bar area.
  - The plugin is never called at runtime.
- **C4 [GAP] Orientation.** Landscape is enabled in `Info.plist`, but the layout is designed for portrait only and was never tested in landscape. Decide: lock to portrait (needs owner approval, because it changes `Info.plist`), or support landscape.
- **C5 [GAP] Remote web font.** `index.html` loads Be Vietnam Pro from Google Fonts. When offline, or on first launch without network, the text falls back to the system font, and every launch sends a request to Google. Bundle the font locally.
- **C6 [GAP] iOS-incorrect copy.** The backup card says "Dữ liệu chỉ nằm trong trình duyệt này" (`src/pages/Backup.jsx:57`). This was found during P0 and left out of scope there.
- **C7 [REC] Legacy template key.** `UIRequiredDeviceCapabilities = armv7` is harmless but outdated. Change it only with approval (`Info.plist`).

### D. Responsive UX

- **D1 [VERIFY] Viewport height.** `100vh` is used on `.shell` and `.side` (`src/index.css:7-8`). In WKWebView `vh` ignores dynamic toolbars and the keyboard. Prefer `100dvh` with a fallback.
- **D2 [VERIFY] Modal width.** `.mbox` is `width: 420px; max-width: 92vw` (`src/index.css:104`), and its 3-column footer buttons use 13 px text. They may wrap or be cramped on a 320–375 pt screen (SE or mini).
- **D3 [VERIFY] Top bar height.** The top bar wraps (search on its own row), plus the `TABS` strip and the safe-area padding. That uses about 200 pt of vertical space on small phones (visible in the P0 screenshot).
- **D4 [GAP] No reduced-motion handling.** There is no `prefers-reduced-motion` rule. This matters only if animation is added.

## 4. Design skills and references

None of the requested skills are installed locally. Checked `~/.claude/skills`, the plugin directories, and a name search for "taste", "hallmark", "impeccable", "gsap" and "scroll-craft": no matches. `gsap` is not a dependency. Nothing was downloaded or installed.

| Skill | Status | Recommendation |
|---|---|---|
| Taste, Hallmark | Not available | Use as a review checklist (consistency of colour, radius and type scale) **after** P1.3 tokens exist. They are not needed for P1.1 or P1.2. |
| Impeccable (pbakaus/impeccable) | Not available | Best fit for P1.3 hierarchy, spacing and typography. Installing it needs a separate owner approval and a review of its contents first. |
| GSAP skill, Scroll Craft (nateherkai/scroll-craft) | Not available | **Not recommended for P1.** See below. |

Why not GSAP or scroll animation in P1:
- The app is a data-entry planner, and motion does not materially improve these tasks.
- GSAP would add about 70 kB to a WKWebView bundle that is already 431 kB.
- If motion is ever added (for example a tab or sheet transition), use CSS transitions first, and follow these rules:
  - Gate it on `prefers-reduced-motion`.
  - Clean up `gsap.context()` and `ScrollTrigger` instances on unmount.
  - Measure scroll smoothness on a real device.

## 5. Workstreams

Each task lists: **Objective · Files · Expected behaviour · Verification · Acceptance · Depends on · Risk**.

### P1.1 — Native interaction foundation

**P1.1a Stable test identifiers** (do this first)
- **Objective:** make UI tests locate elements deterministically.
- **Files:** `src/App.jsx` (NAV, TABS, popup), `src/pages/Backup.jsx`, `src/pages/Me.jsx`, `ios/App/AppUITests/AppUITests.swift`.
- **Expected behaviour:**
  - Key controls get `data-testid` plus an accessible name.
  - The XCUITest helpers query by those names.
  - No coordinate or swipe heuristics are needed for the tab bar.
- **Verification:** the existing 9 iOS tests and 276 Playwright tests still pass, and the helpers no longer rely on `links[] || buttons[]` fallbacks.
- **Acceptance:** every element the UI tests touch has a unique identifier, and there are 0 visual changes (screenshot diff).
- **Depends on:** P0 PASS.
- **Risk:** Low.

**P1.1b Status bar**
- **Objective:** status bar text is legible on the light background.
- **Files:** `capacitor.config.json` (`StatusBar.style`), plus optionally a `src/platform/` call to `StatusBar.setStyle`.
- **Expected behaviour:** the time and battery are dark on `#fff7f9`.
- **Verification:** Simulator screenshot, plus manual check on a real iPhone.
- **Acceptance:** status bar glyphs are visible in a screenshot of the Home, Me and Backup screens.
- **Depends on:** P1.1a.
- **Risk:** Low.

**P1.1c Keyboard behaviour**
- **Objective:** the focused input is never hidden, the page does not zoom on focus, and the tab bar hides while the keyboard is open.
- **Files:** `src/index.css` (16 px inputs), optionally `src/platform/keyboard.js` using `@capacitor/keyboard` events to toggle a body class.
- **Verification:** XCUITest focuses the search field and the name field, then asserts the field is hittable and the tab bar is hidden or not overlapping. Manual check on a device.
- **Acceptance:** the field is fully visible above the keyboard on iPhone SE and 17 Pro Max sized simulators, and the page scale is still 1 after focus.
- **Depends on:** P1.1a.
- **Risk:** Medium, because `resize` modes interact with the fixed elements.

**P1.1d Back navigation**
- **Objective:** a predictable way back.
- **Files:** `Crumb` in `Pages2.jsx` and `Pages3.jsx`; optionally enable the WKWebView swipe-back gesture natively (needs a native change, so approval first).
- **Expected behaviour:**
  - Back uses a `<button>`, not `<a href="#">`.
  - With no history (cold launch or deep link), back falls back to the parent tab.
- **Verification:** Playwright opens a deep link directly, presses back, and lands on the parent tab. XCUITest checks the same on device.
- **Acceptance:** 0 dead-end pages among routes reachable from the tabs.
- **Depends on:** P1.1a.
- **Risk:** Medium (many routes).

**P1.1e Touch feedback**
- **Objective:** visible pressed states, and no grey tap flash.
- **Files:** `src/index.css` (`:active`, `-webkit-tap-highlight-color`). Haptics only on destructive confirms, and optional.
- **Verification:** visual check plus manual check on a device.
- **Acceptance:** every `.btn`, `.nav` and `.chip2` has an `:active` style.
- **Risk:** Low.

**P1.1f Navigation consolidation** (needs an owner decision)
- **Objective:** one primary navigation pattern on mobile.
- **Options:** hide the top `TABS` strip on mobile, or move its items into Explore.
- **Risk:** Medium, because it touches UI layout and needs approval.

### P1.2 — App lifecycle and reliability

**P1.2a Flush on background**
- **Objective:** no lost edits when the app is backgrounded or killed.
- **Files:** a new `src/platform/lifecycle.js` (`@capacitor/app` `appStateChange` and `pause`, plus `visibilitychange` and `pagehide` on web) that calls `flushStorage()`; registered from `src/main.jsx`.
- **Expected behaviour:**
  - When the app goes inactive, it waits for pending writes.
  - A failure is shown when the app resumes.
- **Verification:**
  - Unit test: with a fake Preferences, a `pause` event awaits the pending write.
  - XCUITest: type a name, then immediately press Home and terminate, **with no `sleep(2)`**, relaunch, and check the name is still there.
- **Acceptance:** the sleep-free persistence test passes 10 out of 10 consecutive runs.
- **Depends on:** P1.1a.
- **Risk:** Medium. iOS allows only about 5 s of background time; `Preferences.set` is fast, but this must be measured.

**P1.2b Resume re-check**
- **Objective:** write failures that happen while the app is in the background are shown when it comes back.
- **Files:** `lifecycle.js`, `store.jsx` (the `onWriteStatus` path already exists).
- **Verification:** unit test with an injected failure followed by a resume event.
- **Acceptance:** the `DataNotice` alert appears after resume when a write failed.
- **Risk:** Low.

**P1.2c Shell-level ErrorBoundary**
- **Objective:** no blank screen from a render error in the shell.
- **Files:** `src/main.jsx`, `src/Recovery.jsx`.
- **Verification:** Playwright injects a throwing shell component (test-only flag) and checks that the recovery UI is shown.
- **Acceptance:** `page-error` is visible and the export button is still reachable.
- **Risk:** Low.

**P1.2d Boot experience**
- **Objective:** no blank flash between the splash and the first render.
- **Files:** `index.html` (a static, accessible loading state inside `#root`), `src/storage.js` (optionally read Preferences in bulk with one `keys()`/`get` pass, after measuring).
- **Verification:** measure time-to-first-render on the Simulator from launch logs; check visually.
- **Acceptance:** no white frame after the splash, and boot time with no more than 200 keys stays under the measured baseline.
- **Risk:** Medium (boot path; P0 regression risk).

### P1.3 — Native visual identity

**P1.3a App icon and splash**
- **Objective:** replace the Capacitor placeholders.
- **Files:** `ios/App/App/Assets.xcassets/AppIcon.appiconset`, `Splash.imageset`, and `capacitor.config.json` `backgroundColor`.
- **Owner input needed:** the artwork, or approval of a generated design.
- **Verification:** visual check on the home screen and launch screen of the Simulator and a device.
- **Acceptance:** no Capacitor artwork remains, the icon has no alpha channel and is 1024×1024 for the single-size asset, and the splash background matches the app background.
- **Risk:** Low. Do not touch the Bundle ID or signing.

**P1.3b Event popup**
- **Objective:** stop the recurring popup, and make its buttons honest.
- **Files:** `src/App.jsx:48,54,181-198`.
- **Findings:**
  - It is shown whenever `sessionStorage.evt !== '1'`, which means every cold launch.
  - "Ẩn trong hôm nay" (hide for today) runs `set({})` and `close()`, which is a no-op save plus closing for this session only.
  - "Ẩn trong 1 tuần" (hide for 1 week) runs `close()` only.
- **Expected behaviour:** the hide durations are persisted (a timestamp key added to backup `DATA_KEYS` or deliberately excluded), or the popup is removed on iOS. Owner decision.
- **Verification:**
  - Playwright: hide for 1 week, reload and restart, popup not shown; advance the mocked clock 8 days, popup shown again.
  - XCUITest: `dismissEventsIfPresent` is no longer needed after the first run.
- **Acceptance:** each button does what its label says.
- **Risk:** Low. The backup-format impact must be documented.

**P1.3c Typography and spacing**
- **Objective:** bundle the local font, and use 16 px input text.
- **Files:** `index.html`, `src/index.css`, `public/fonts/`.
- **Verification:** go offline, launch, and the font still renders; Playwright screenshot comparison.
- **Acceptance:** no request to `fonts.googleapis.com` in network logs.
- **Risk:** Low.

**P1.3d Copy fixes**
- **Objective:** fix the iOS-incorrect "trình duyệt" (browser) wording (`Backup.jsx:57`).
- **Risk:** Low.

### P1.4 — Real-device QA (manual and Simulator)

- **Matrix:**
  - Simulators: iPhone SE (3rd gen, 375 pt), iPhone 17 (402 pt), iPhone 17 Pro Max.
  - At least 1 real iPhone, installed with the free Apple ID (7-day signing).
- **Scenarios:**
  - Cold launch.
  - Background then resume.
  - Kill then relaunch, with data persisted.
  - Keyboard on search, name and guest inputs.
  - Popup.
  - Backup export to Files, then import.
  - Undo.
  - Wipe.
  - Back from a deep page.
  - Orientation (as decided in C4).
- **Evidence:** a checklist with a screenshot for each scenario, stored under `docs/ios/qa/`.
- **Acceptance:** every scenario passes on at least 1 small and 1 large device, and failures are logged with steps.
- **Limit:** device results must be recorded by whoever runs them. They cannot be automated here, and must not be claimed until done.

## 6. Dependencies and order

```
P0 PASS ─► P1.1a ids ─► P1.2a flush ─► P1.2b/c/d ─► P1.1b–e ─► P1.3a–d ─► P1.4 device QA
                         (data first)                (owner decisions: P1.1f, P1.3a art, P1.3b, C4)
```

P1.2 comes before visual work because it affects data integrity.

## 7. Risk assessment

| # | Risk | Severity | Mitigation |
|---|---|---|---|
| R1 | A lifecycle flush hangs or exceeds the iOS background time | High | Time-box with `withTimeout`, never block the UI, and treat a flush failure as a write failure (alert on resume) |
| R2 | Boot-path changes reintroduce the P0 storage defects | High | P0 unit and datasafety specs must pass at every stage; add a boot-timing test |
| R3 | Keyboard `resize` change breaks the fixed tab bar or modals | Medium | One change at a time; XCUITest checks hittability on SE and Pro Max |
| R4 | Popup hide key changes the backup format | Medium | Decide explicitly whether it is in `DATA_KEYS`; document it; add a backup round-trip test |
| R5 | Navigation consolidation surprises the owner | Medium | Owner approval before P1.1f |
| R6 | Changing native files (`Info.plist`, gestures) touches what P0 rules protect | Medium | Every native-file change needs explicit approval; never touch the Bundle ID or signing |
| R7 | Flaky UI tests hide real failures | Medium | Identifiers (P1.1a) first; 3 consecutive full green runs per gate; no retries |
| R8 | Free Apple ID signing expires in 7 days, blocking device QA | Low | Re-sign before each device QA session; record the build date |

## 8. Test strategy and gates

| Gate | Content | Applies to |
|---|---|---|
| G1 Unit/component | `npm run test:unit` (40 tests today) plus new lifecycle and keyboard-state units | all |
| G2 Playwright | Full suite (276 today) plus new specs for back navigation, the popup and the shell boundary | all |
| G3 Simulator UI | `scripts/ios-p0.sh` plus new XCUITests (sleep-free persistence, keyboard, popup, back) | P1.1, P1.2, P1.3 |
| G4 Lifecycle/persistence | background → kill → relaunch, run 10×; resume with an injected failure | P1.2 |
| G5 Real iPhone | P1.4 checklist | before marking P1 done |

Every stage follows the same steps:
1. Preflight (task contract).
2. Small change.
3. G1–G3.
4. Full regression.
5. Independent verifier (read-only agent).
6. Checkpoint report in `docs/ios/`.

A red gate stops progress until the root cause is understood. That means no retries, no added sleeps and no weakened assertions.

## 9. Checkpoints and commit boundaries (each needs explicit approval)

1. `test(ios): stable accessibility identifiers` (P1.1a)
2. `fix(ios): flush native writes on background and resume` (P1.2a–b)
3. `fix(ios): shell error boundary and boot state` (P1.2c–d)
4. `fix(ios): status bar, keyboard, back navigation, touch feedback` (P1.1b–e)
5. `feat(ios): app icon, splash, local font, popup behaviour` (P1.3)
6. `docs(ios): device QA report` (P1.4)

## 10. Out of scope

- TestFlight, App Store, a paid developer account, push, deploy.
- Changes to the Bundle ID (`com.weddingplan.app`), signing, entitlements or provisioning.
- Seating guest names and the fake-feature audit (Priority 2).
- New features, backend, sync or AI changes.
- GSAP or scroll-driven animation.
- Installing the design skills without separate approval.
- Backup-format changes without a documented, approved migration.
