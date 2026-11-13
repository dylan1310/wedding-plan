# Data Protection Implementation Report

Addresses F-21 (silent overwrite / no export) and F-22 (wipe also deleted AI keys). Code: `src/backup.js`, `src/pages/Backup.jsx` (card on `/me`).

## Behaviour
- **Export**: JSON `{ app: 'plan-cuoi', version: 1, exportedAt, data: { <localStorage key>: <string> } }`, file `plan-cuoi-backup-YYYY-MM-DD.json`. AI keys/`pc-ai` are **never** exported. Last-export timestamp stored (`pc-last-export`) and shown; a warning appears if data exists and no export in 14 days.
- **Import**: file read client-side; max 5 MB; JSON parse; `app` and `data` validated; version check (newer than supported is rejected with a clear message); each value validated; then a **preview** (counts of guests, tasks, favourites, etc.) next to the current data. Nothing is written until the user chooses **Merge** or **Replace**. Replace on existing data requires a confirmation dialog.
- **Recovery**: before any write a snapshot is saved (`pc-backup-prev`); a failed write rolls back; "Hoàn tác lần nhập gần nhất" restores it (with confirm).
- **Wipe**: confirm dialog; removes only app data keys; **AI keys are kept**.

## Tests (`tests/backup.spec.js`, 11 tests, all pass)
Populated export (valid JSON, no secret leaked) · empty export is re-importable · valid import into empty app (preview shown, nothing written before confirm, data restored after reload, visible in Guests/Budget) · invalid JSON rejected · wrong-app file rejected · newer version rejected · replace dismissed keeps data · replace confirmed then undo restores · merge keeps existing and adds new · AI keys survive import · wipe keeps AI keys.

## Limits
- Data still lives only in this browser; export is manual. Merge semantics are by structure (lists appended/deduped, scalars keep current); not field-level.
- Import was tested in Chrome only. Very large (near 5 MB) files and localStorage quota failure were not load-tested (rollback path exists but is not covered by a test).
