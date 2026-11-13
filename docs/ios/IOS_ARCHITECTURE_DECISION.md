# iOS Architecture Decision Record (ADR-iOS-001)

Status: **PROPOSED, awaiting product-owner approval.** Supersedes the earlier unreviewed draft. Nothing here has been built or run on iOS.
Date: 2026-11-13. Author: Agent A1 (iOS Architecture).
Legend: **[M]** measured in this repo/machine, **[V]** verified against npm registry / Apple or Capacitor docs fetched today, **[U]** unverified (from general knowledge; confirm before relying on it).

## 1. Context and decision drivers

Fixed product decisions (non-negotiable): data moves Web <-> iOS only by manual JSON export/import (no backend, no sync); distribution via TestFlight; private single-user; the Web app must keep working.

Decision drivers (D1-D7), in priority order:
1. **D1 Reuse** of the existing source and business rules (migrations, backup validate/merge, AI client) so Web and iOS cannot diverge on data semantics.
2. **D2 Backup-file compatibility**: one JSON format (`app: plan-cuoi`, BACKUP_VERSION 1, schemaVersion 2) must round-trip between Web and iOS.
3. **D3 Native UX quality** (user wants more than a bare WebView).
4. **D4 Reliable local storage and file transfer** (data loss is the worst failure).
5. **D5 Build/release complexity** for a one-person TestFlight pipeline.
6. **D6 Maintainability**: one developer, one UI codebase preferred.
7. **D7 Long-term evolution** (room to go more native later without a rewrite).

## 2. Measurements of the repo [M]

| Fact | Value |
|---|---|
| Source files in `src/` | 25 (incl. assets) |
| JS/JSX lines | 2,487 total: 2,132 UI (`App.jsx` 197 + 13 files in `pages/` 1,935), 346 logic/state (`storage.js` 69, `backup.js` 110, `ai.js` 64, `data.js` 84, `store.jsx` 19), `main.jsx` 9 |
| CSS | 358 lines (`index.css` 174, `App.css` 184); 471 `className=` and 226 inline `style={{` usages in JSX |
| Routes | 100 `<Route>` elements in `App.jsx` (at least 2 are `<Navigate>` redirects) served by only 13 page files. The brief's "~114" does not match this count; the repo figure is used here |
| Router | `react-router-dom` used in 13 files (App + all pages) |
| `lucide-react` (web SVG components) | imported in 8 files |
| Direct `localStorage`/`sessionStorage` outside `storage.js` | 5 files (`App.jsx`, `Me.jsx`, `Pages2.jsx`, `Pages3.jsx`, `More.jsx`), 11 call sites |
| Other DOM/browser API in UI (`document/window/navigator`) | 6 files, 11 call sites; 4 `navigator.clipboard`, 2 `<input type=file>` |
| Backend / native deps | none; runtime deps are only react, react-dom, react-router-dom, lucide-react |
| Test suite | Playwright (web) in `tests/` (backup, journeys, smoke) |

Platform-agnostic share:
- Pure logic with no DOM: `data.js`, most of `storage.js` (migrations, `initialState`, `migrateState`), `parseBackup`/`mergeState`/`summarize`/`applyBackup` in `backup.js`, request building in `ai.js`. Roughly **250-300 of 346 logic lines** are portable (estimate from reading; only `readRaw/writeRaw` localStorage seam, `downloadBackup` Blob/`<a>` code, and `FileReader` in `ai.js` are platform-bound).
- UI: **2,132 of 2,487 JS lines (86%)** are React DOM components + router + CSS classes; none is directly reusable in React Native or SwiftUI.

Implication: reuse is nearly total under Capacitor (all 2,487 lines), ~10-14% under React Native (logic only; UI, router, CSS, lucide web components rewritten), ~0% as code under SwiftUI (logic and schema must be re-implemented in Swift, ~346 lines of behavior but with its own test burden).

## 3. Alternatives

**A. Capacitor + existing React app.** WKWebView hosts the Vite build; native features via plugins. Versions [V]: `@capacitor/core` and `@capacitor/ios` 8.6.2, Filesystem 8.1.5, Share 8.0.3, Preferences 8.0.1, Camera 8.2.6, Haptics 8.0.2, Local-notifications 8.3.1. Capacitor 8 requires Xcode >= 26.0 and uses Swift Package Manager by default (Capacitor docs, fetched). Capacitor CLI needs Node >= 22 (Node 25.9 OK) [V].

**B. React Native (incl. Expo).** Versions [V]: `react-native` 0.88.1, `expo` 58.0.25, expo-file-system 58.0.13, expo-secure-store 58.0.3. Note `react-native` declares engines `^22.13 || ^24.3 || >=26`; this machine has Node 25.9, which is outside that range (engine warning/possible incompatibility; would need Node 24 LTS) [V]. Requires new navigation (React Navigation/Expo Router), replacing every DOM element and CSS class with RN primitives/StyleSheet, and replacing lucide-react with lucide-react-native or similar [U on exact compatibility]. Web would then need react-native-web or a second UI to stay alive; otherwise the web app and iOS app become two UI codebases.

**C. Native SwiftUI.** Best platform fit; no JS. Requires re-implementing schema v2, migrations, backup parse/merge/validate, AI HTTP clients (OpenAI/Anthropic/Gemini) and ~100 routes' worth of screens in Swift, and keeping them byte-compatible with the Web JSON. Two permanent codebases.

## 4. Evaluation matrix

Scores 1 (poor) to 5 (excellent). Weights sum to 100. Weighted total = sum(weight x score) / 5, giving 0-100.

| Criterion | Weight | Capacitor | RN/Expo | SwiftUI | Justification |
|---|---|---|---|---|---|
| Reuse of source/business logic | 25 | 5 | 2 | 1 | 100% vs ~14% (logic) vs ~0% of code, per section 2 |
| Native UX quality | 15 | 3 | 4 | 5 | WebView can reach safe-area/tab-bar/haptics polish but not native scrolling/gesture/transition fidelity; SwiftUI highest |
| iOS lifecycle/API support | 10 | 4 | 4 | 5 | Capacitor has official plugins for all MVP needs (files, share, camera, haptics, notifications, app state); newest/rare iOS APIs need custom Swift plugin; SwiftUI has everything |
| Local storage + file transfer | 10 | 4 | 4 | 5 | All three can write JSON to the app sandbox and use the share sheet / document picker. Capacitor needs the sync-to-async storage refactor (section 7) and must avoid relying on WKWebView localStorage alone |
| Performance + maintainability | 10 | 4 | 3 | 3 | App is light (forms, lists, calculators); WebView performance adequate [U, untested]. Capacitor: one UI codebase. RN and SwiftUI each add a second UI codebase beside Web |
| Build/release complexity (TestFlight) | 15 | 4 | 3 | 4 | All need full Xcode + Apple Developer account. Capacitor adds a `vite build` + `cap sync` step; RN/Expo adds Metro/prebuild/native-module toolchain and a Node-version constraint; SwiftUI is one toolchain but a full new project |
| Long-term evolution | 15 | 3 | 4 | 4 | Capacitor has a UX ceiling but allows screen-by-screen replacement with native views via plugins; RN/SwiftUI have no ceiling but start from a rewrite |
| **Weighted total** | 100 | **79** | **67** | **70** | 395/5, 335/5, 350/5 |

Sensitivity: SwiftUI overtakes Capacitor only if reuse weight falls below roughly 10 and native UX/long-term weights rise correspondingly; with a one-person private app and a fixed JSON contract, that is not the case today. Weights are the author's judgment and should be confirmed by the product owner.

## 5. Decision

**Select Option A: Capacitor 8 + the existing React app, with a mandatory platform-adapter layer and a mobile shell**, because D1/D2/D6 dominate (one logic implementation guarantees backup round-trip) and the app's workload does not need native rendering. This is a conditional selection: see re-evaluation triggers (section 10). It is not chosen merely because the app is React; RN was rejected on measured reuse (~14%) and because it would still require a separate UI from the Web build.

Trade-offs accepted:
- UX ceiling below native; mitigated by mobile shell (bottom tab bar, safe areas, sheets, large touch targets, haptics) and incremental native replacement.
- Guideline 4.2 exposure for a web-view-based app (section 9 and risk register R-01).
- Async native storage forces one real refactor of `storage.js` and `store.jsx`.
- Third-party plugin needed for Keychain secrets (R-07).

## 6. Architecture

```mermaid
flowchart TB
  subgraph Shared["Shared (platform-agnostic, same code Web + iOS)"]
    UI["React UI: App.jsx + 13 pages (react-router)"]
    Store["store.jsx (state, save/load via storage facade)"]
    Core["core: schema v2 + migrations, backup parse/merge/summarize, ai request/response, data.js"]
  end
  subgraph Adapters["platform/ adapters (interface identical)"]
    KV["kv: get/set/remove (hydrated sync cache + write-through)"]
    Files["files: saveAndShare(name,text), pickText(accept)"]
    Clip["clipboard.write"]
    Sec["secrets: get/set/remove (AI keys)"]
    Net["http: fetch (AI providers)"]
    Photo["photos.pick (post-MVP)"]
    Notif["notify.schedule (post-MVP)"]
  end
  UI --> Store --> Core
  Store --> KV
  Core --> KV
  Core --> Files
  Core --> Sec
  Core --> Net
  subgraph Web["Web target (Vite build)"]
    WKV["localStorage"]
    WF["Blob + a[download], input[type=file]"]
    WS["localStorage key pc-ai"]
    WN["browser fetch direct to provider"]
  end
  subgraph iOS["iOS target (Capacitor 8 / WKWebView)"]
    IKV["Capacitor Preferences or Filesystem JSON file (app sandbox)"]
    IF["Filesystem + Share sheet / document picker"]
    IS["Keychain via secure-storage plugin (third-party, to vet)"]
    IN["fetch from WebView (CORS applies) or CapacitorHttp [U]"]
  end
  KV --> WKV
  KV --> IKV
  Files --> WF
  Files --> IF
  Sec --> WS
  Sec --> IS
  Net --> WN
  Net --> IN
  WF -. "plan-cuoi-backup-YYYY-MM-DD.json (manual)" .- IF
```

Data flow between targets: only the JSON backup file (via AirDrop/Files/iCloud Drive/Mail chosen by the user). AI keys are never in the backup (`pc-ai` excluded, already true in `backup.js` [M]). Secrets live in Keychain on iOS (at-rest only; a key used client-side can still be extracted by the device owner; acceptable for private single-user, documented).

### Dependency map

| Layer | Depends on | Notes |
|---|---|---|
| Pages (13) | react, react-router-dom, lucide-react, store, data, backup, ai | Only 5 files touch localStorage directly and 6 touch DOM APIs; these must be routed through adapters first |
| store.jsx | storage facade | `loadState` is synchronous today [M]; must become hydrate-then-render |
| backup.js | storage facade, files adapter | Move Blob/`<a>` out into `platform/web` |
| ai.js | storage facade, secrets adapter, fetch | `FileReader` base64 remains valid in WebView |
| iOS build | Xcode >= 26, Apple signing, `@capacitor/{core,cli,ios}` 8.6.x + filesystem, share, preferences (+ haptics, status-bar, keyboard) | SPM default; CocoaPods not required |
| Web build | unchanged: Vite 8 | Adapters default to web implementations; Playwright suite stays valid |

## 7. Implementation implications

1. Introduce `src/platform/` with web implementations first and zero behavior change; migrate the 5 direct-storage files and 4 clipboard / 2 file-input sites to it. Run Playwright to prove no regression (this part is not blocked by Xcode).
2. Storage: do not use WKWebView `localStorage` as the primary store on iOS (web storage eviction behavior is not guaranteed; [U] exact conditions). Keep the synchronous API with an in-memory cache hydrated before first render; write-through async to Preferences or a Filesystem file; surface write failures. Add migration tests for the hydrate path.
3. Backup export on iOS: write file to sandbox, then Share sheet (save to Files/AirDrop). Import: document picker -> text -> existing `parseBackup`/`applyBackup`. Keep `MAX_BYTES` 5 MB limit consistent; photos excluded from JSON in v1.
4. Mobile shell activated by `Capacitor.isNativePlatform()` only; desktop web layout unchanged.
5. Keep `vite.config.js` build output the single source for both targets (`webDir: dist`).

## 8. MVP scope proposal (iOS v0.1, TestFlight)

In: all existing pages as-is; mobile shell; adapters; persistent storage in sandbox; JSON export via Share sheet and import via picker with the existing merge/replace + safety snapshot; AI settings with Keychain key; haptics, status bar, splash, safe-area, keyboard handling; app-icon and launch screen.
Out (post-MVP): photos module (currently placeholder per prior draft [U: not re-verified]), local notifications, widgets, iCloud, any sync, App Store public release.
Prerequisite on the product side: the earlier draft noted unfinished Web scope items (partner-code removal, etc.); this ADR did not re-verify them [U]. They should land before shipping, to avoid shipping stale collaboration UI.

## 9. Apple prerequisites and BLOCKED items

| Prerequisite | Status |
|---|---|
| Full Xcode >= 26 (Capacitor 8) from Mac App Store/developer.apple.com, plus iOS platform/simulator runtime, license accepted, `xcode-select -s` | **BLOCKED** [M: only Command Line Tools present] |
| iOS Simulator / iPhoneOS SDK | **BLOCKED** (needs Xcode) |
| Physical iPhone for device testing | **BLOCKED / unknown** |
| Apple Developer Program ($99/year) | **UNKNOWN** membership; required for TestFlight [U on current price; verify on developer.apple.com] |
| Bundle ID (explicit App ID, e.g. reverse-DNS, chosen by owner) | Not created; needs the account |
| Signing certificate + provisioning (Xcode automatic signing) | **BLOCKED** (0 identities [M]) |
| App Store Connect app record, privacy answers, export-compliance answers | Not started; needs the account |
| TestFlight: upload build, then internal testers (members of the team) and/or external testers | External testers require TestFlight App Review of the first build and significant updates; internal testing does not [U: from general knowledge; confirm] |

Everything not needing Xcode (adapters, storage refactor, web regression tests, docs) is NOT blocked.

**App Store Guideline 4.2 (honest note).** Guideline 4.2 (fetched): apps should include "features, content, and UI that elevate it beyond a repackaged website." Guideline 2.2 (fetched): TestFlight builds "should be intended for public distribution and should comply with the App Review Guidelines," and significant updates go through TestFlight App Review. So an external-tester beta of a thin WebView wrapper can be rejected under 4.2 even though it is private. Mitigations: native file export/import via Share/Files, Keychain, haptics, native shell UX, offline operation, and prefer internal testing (no beta review, [U]) for a one-person app. Passing review cannot be guaranteed.

## 10. Fallbacks and re-evaluation triggers

Re-evaluate (consider SwiftUI shell + embedded web, or full SwiftUI) if any occurs:
- Beta review rejects the build under 4.2 and native additions cannot satisfy it.
- WKWebView storage/perf problems in real-device tests (data loss, jank on the largest pages `Pages3.jsx`/`More.jsx`).
- Required iOS feature is not available through Capacitor plugins and a custom plugin proves costly.
- Owner later requires App-Store-grade native feel or widgets/Live Activities as core.
- Xcode/Apple account cannot be obtained (then iOS work stops; Web stays the product, optionally shipped as an installable PWA [U, not evaluated]).

React Native is re-considered only if the Web app were to be retired, since that is the one case where UI reuse stops mattering.

## 11. Decision requests

1. Approve Capacitor 8 with conditions above (or override).
2. Install full Xcode >= 26 and confirm free disk (63 GiB free [M]).
3. State whether an Apple Developer Program membership exists, and whether external TestFlight testers are needed or internal-only suffices.
4. Confirm criterion weights in section 4.
