# C1 – iOS Foundation Report

**Status: PARTIAL** (build + launch + native storage PASS; navigation via UI automation and restart-persistence NOT YET TESTED; Apple-signed device install not done).

## Decisions applied
Capacitor 8.6.2 (ADR option A; owner said "ok" after the ADR). Free Apple ID path: no TestFlight (C7 out of scope/BLOCKED unless a paid membership is obtained). Bundle ID `com.weddingplan.app` (owner-chosen, replaced the earlier placeholder `app.weddingplan.p7k3x2`; must stay stable so reinstalls keep data; free-account signing may reject it if already registered by another developer).

## Environment (verified)
Xcode 27.2 (27B52), iOS 27.2 Simulator runtime, iPhone 17 simulator, macOS 26.6.2, Node 25.9.

## Changes
- Added deps: @capacitor/core, ios, app, preferences, filesystem, share, status-bar, keyboard, haptics (8.x) + @capacitor/cli. `npm audit`: 0 vulnerabilities.
- `capacitor.config.json`, generated `ios/` project (Swift Package Manager, no CocoaPods).
- `src/storage.js`: platform seam. Web = localStorage (unchanged). Native = in-RAM cache hydrated from @capacitor/preferences by `initStorage()` before React renders; write-through async; first run copies existing WebView localStorage keys (copy, not move); native init failure falls back to localStorage. Added `readSession/writeSession`.
- `src/main.jsx`: render after `initStorage()`.
- Storage bypasses removed (App.jsx, Me.jsx, Pages2.jsx, Pages3.jsx). `Pages3.jsx` "Xoá vĩnh viễn" now calls `clearAppData()` (keeps AI keys and the undo snapshot) instead of `localStorage.clear()`; confirm dialog unchanged.
- `index.html`: `viewport-fit=cover`; `src/index.css`: safe-area insets for header and bottom nav.

## Evidence
| Check | Result |
|---|---|
| Web production build | PASS |
| `xcodebuild` Simulator build (iPhone 17, unsigned) | PASS ("BUILD SUCCEEDED") |
| Install + launch on Simulator | PASS (screenshots: home renders, bottom tab bar visible, header below status bar, nav above home indicator) |
| Native storage written | PASS: app container plist contains `CapacitorStorage.plancuoi-state-v1` with schemaVersion 2 |
| Web regression, full Playwright suite | PASS 264/264 (before the final iOS sync; no web code changed afterwards) |
| Lint | 13 warnings, 0 errors (unchanged count) |
| Basic navigation by tapping | NOT TESTED (needs XCUITest; `simctl` cannot tap) |
| Persistence across app restart | NOT TESTED (plist write proven; reload path not exercised by UI) |
| Physical device / signing | NOT TESTED / BLOCKED (needs Apple ID in Xcode, user action) |

## Known issues
- Events pop-up shows on every launch (web behaviour: `sessionStorage`). Acceptable for web; UX spec recommends fixing for iOS.
- Status-bar text styling not tuned; no app icon / splash yet (default Capacitor assets).
- Storage on first native boot: migration path from WebView localStorage is untested.
- `nativeWriteFailed` is only surfaced on the next write.

## Next (C2 proposal)
XCUITest harness (navigation, add guest, restart persistence), mobile shell polish, RSVP status/quotes/web gaps from IOS_DATA_ARCHITECTURE, backup export through Share sheet + import via Files, icon/splash.
