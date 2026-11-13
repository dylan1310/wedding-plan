# iOS C2 Report — Core application & mobile UX

**Status: PARTIAL**

## Objective / scope
Run the web app inside the Capacitor iOS shell, prove core flows on the iOS Simulator with automated UI tests, and make backup export work natively.

## Changes
- `ios/App/App.xcodeproj`: hand-added `AppUITests` UI-test target (bundle `com.weddingplan.app.UITests`) and shared scheme `App.xcscheme` with a TestAction.
- `ios/App/AppUITests/AppUITests.swift`: 4 XCUITests.
- `src/platform/share.js` (new): `isNative()` and `shareTextFile()` (Filesystem cache write + Share sheet, plugins imported dynamically).
- `src/backup.js`: `downloadBackup()` uses the Share sheet on native; web path unchanged. `BACKUP_VERSION` stays 1; `pc-ai` (AI keys) is still excluded.
- Import needs no adapter: `<input type=file>` opens the iOS document picker in WKWebView (not yet automated).

## Tests (iPhone 17 Simulator, iOS 27.2, Xcode 27.2)
| Test | Result |
|---|---|
| testLaunchShowsHomeWithTabBar | PASS |
| testNavigateBetweenTabs | PASS |
| testNamePersistsAfterRestart (terminate + relaunch, native Preferences store) | PASS |
| testExportOpensShareSheet | PASS (assertion is lenient: accepts several share-sheet element names) |
| Web regression (Playwright) | 264/264 PASS |

## Decisions
- Free Apple ID signing; bundle ID `com.weddingplan.app` (Apple may reject it if taken; then change it).
- Export via Share sheet; no custom Swift code.

## Defects / risks (open)
- Simulator only; no physical-device run. Share sheet content (file saved correctly via "Save to Files") not verified.
- Import via document picker not automated; nothing verifies the exported file re-imports on iOS.
- Events popup shows each launch; status-bar style, icon and splash are still Capacitor defaults.
- First-boot migration from WebView localStorage to Preferences untested.
- `nativeWriteFailed` surfaces only on the next write.
- Web Option A gaps and A4 data-transfer gaps remain for C3.

## Exit criteria
- Core flows on Simulator: met (4/4).
- Native backup export: implemented, partially verified.
- Mobile polish: NOT done.

## Recommendation
Proceed to C3 (data transfer hardening + cross-platform fixtures), with a small mobile-polish pass (events popup once, icon/splash, status bar).
