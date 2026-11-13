# iOS Native Integration Report (Checkpoint C4)

**Status: PARTIAL** (Simulator only; no physical device)

## Scope
Secure storage for AI API keys, permissions, files/share, lifecycle.

## Changes
| Area | Change |
|---|---|
| Keychain | Added `capacitor-secure-storage-plugin@0.14.0` (MIT, no runtime deps, no install scripts, SPM). Swift source reviewed: Keychain only, no network, `kSecAttrAccessibleAfterFirstUnlock`, service `cap_sec`. |
| `src/storage.js` | `initStorage()` loads Keychain items into RAM on native. New `readSecret` / `writeSecret` / `removeSecret` / `secretsAvailable`. On web they fall back to localStorage, so the web is unchanged. |
| `src/ai.js` | On iOS the API keys live in the Keychain under `pc-ai-keys`. The provider and models stay in `pc-ai` in Preferences with `keys: {}`. Keys found in plain storage (for example copied from the WebView on first run) move to the Keychain once, and the plain copies are removed. |
| `ios/App/App/Info.plist` | Added `NSCameraUsageDescription` and `NSPhotoLibraryUsageDescription`. The image `<input type=file>` in AI Studio offers "Take Photo" on iOS; without the camera string the app would crash. |
| Files/Share | Export goes through the Share sheet (from C2). Import uses the native document picker through `<input type=file>`. |

## Tests (iPhone 17 Simulator, iOS 27.2)
| Test | Result |
|---|---|
| testApiKeySurvivesRestartViaKeychain: test key typed, app terminated and relaunched, key still connected | PASS, 3/3 runs from a fresh install, plus the full suite |
| Preferences plist inspected after the test: test key absent (`keys: {}`) | PASS |
| Other XCUITests (launch, tabs, persistence, export) | 4/4 PASS |
| Unit (backup fixtures) | 11/11 PASS |
| Web Playwright | 264/264 PASS |

Only a fake test key (`TESTKEY-not-real-123`) was used. No real provider was called.

## Findings and decisions
- **Unsigned builds have no Keychain.** With `CODE_SIGNING_ALLOWED=NO` the Keychain call fails and keys fall back to plain Preferences. The first test run passed for that reason, so it was not real evidence. iOS tests must be run with ad-hoc signing: `CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=YES`. Apps installed on a device are always signed.
- **Keychain items survive app deletion on iOS.** After a reinstall the AI key is still there while plan data is gone. The UI test disconnects any leftover key before it starts.
- **Fallback decision:** if the Keychain is unavailable on native, keys are stored in Preferences so that AI still works. This is a risk that should be surfaced.

## Owner decision: "Xoá vĩnh viễn" also removes AI keys (2026-11-13)
- `src/ai.js` `clearAi()` removes `pc-ai` from Preferences/localStorage and `pc-ai-keys` from the Keychain.
- `src/pages/Pages3.jsx` (Xoá tài khoản): runs `clearAppData()` and `clearAi()`, then waits for native writes (`flushStorage()`) before reloading. The confirm text says AI keys are deleted.
- The "Xóa dữ liệu" button on the Backup card is unchanged: it keeps AI keys, as its confirm text says.
- `src/storage.js`: native writes are tracked; `flushStorage()` waits for them.
- Tests: Playwright `"Xoá vĩnh viễn" removes plan data and AI keys` (web); unit test that `clearAppData` keeps the key and `clearAi` removes it; XCUITest `testPermanentDeleteRemovesKeychainKey` (iOS: type key → Xoá vĩnh viễn → relaunch → key gone).

## Open
- Not run on a physical iPhone; Keychain behaviour with free-Apple-ID signing is not verified.
- When the Keychain is unavailable the fallback is silent; there is no UI warning.
- Camera and photo flow not exercised by tests (permission prompt, "Take Photo").
- Lifecycle: data is written to Preferences asynchronously. A kill within milliseconds of a write could lose that write. Not tested.
- The events popup still shows on every launch, and the icon and splash are still the Capacitor defaults (C2 polish).

## Recommendation
Proceed to C5 (AI on iOS: mocked provider tests, network/CORS behaviour in WKWebView; real provider BLOCKED without a key). Decide whether account deletion should wipe AI keys.
