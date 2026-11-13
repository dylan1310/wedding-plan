# iOS C3 Report — Data transfer hardening

**Status: PARTIAL**

## Scope
Close the data-transfer gaps found in the A4 audit, and test the backup format with shared fixtures. Format unchanged (BACKUP_VERSION 1, schemaVersion 2).

## Changes
- `src/storage.js` `migrateState`: guests without a name are kept (name `(không tên)`) instead of being dropped silently. Non-object entries are still removed.
- `src/backup.js`: `memory` is now merged; the import writes a `pc-import-pending` marker and clears it when done; `importInterrupted()` reports a leftover marker. Rollback and undo also clear it.
- `src/pages/Backup.jsx`: shows a warning with the undo button when the last import was interrupted.
- `tests/fixtures/*.json`: v1 legacy, v2 current, state too new, version too new, wrong app, secret leak, corrupt.
- `tests/unit/backup.unit.mjs` (`npm run test:unit`): 11 tests, all PASS. The same `src/backup.js` runs on web and in the iOS WebView.

## Results
| Suite | Result |
|---|---|
| Unit (fixtures) | 11/11 PASS |
| Web Playwright | 264/264 PASS |
| iOS XCUITest (Simulator) | 4/4 PASS |

## Verified behaviours
Legacy v1 upgrades; too-new state/version rejected; wrong app and corrupt JSON rejected; `pc-ai` is never exported or imported; replace is undoable; merge keeps current data without duplicating identical items; export→parse round trip.

## Open
- Merge de-duplicates by identical JSON only: a guest edited on one side appears twice. Guests have no stable id.
- Interrupted-import detection is only covered by a unit test, not by killing the app mid-import.
- Exported file → Files → re-import on a real iOS device not run; Simulator only.
- `pc-email`, `pc-phone`, `pc-ref`, `pc-partner` are still exported (owner decision pending).
- Replace still uses `window.confirm` and a full page reload.

## Recommendation
Proceed to C4 (native integration: secure storage for AI keys, lifecycle, permissions) after deciding whether personal keys stay in backups.
