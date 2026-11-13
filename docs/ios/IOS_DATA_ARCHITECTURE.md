# iOS Data Architecture: storage audit and portable JSON contract

Status: PROPOSED. Author: Agent A4. Source of truth is the code at audit time (2026-11-13); every claim cites a file. "UNVERIFIED" marks anything not confirmed in code.

Product decision (confirmed): no backend, no sync. Web and iOS keep independent local storage. Data moves only by manual JSON export/import.

Files audited: `src/storage.js`, `src/backup.js`, `src/store.jsx`, `src/ai.js`, `src/pages/Backup.jsx`, `tests/backup.spec.js`, `docs/DATA_PROTECTION_IMPLEMENTATION_REPORT.md`, plus grep of all `localStorage`/`sessionStorage` users.

## 1. Data inventory (every persisted key)

| Key | Owner (file) | Content | In export (`DATA_KEYS`)? | Secret / sensitive | Portable web<->iOS? |
|---|---|---|---|---|---|
| `plancuoi-state-v1` | storage.js / store.jsx | Whole plan state JSON (schemaVersion 2). Name kept for legacy; version lives inside. | YES | PII: names, guest names, budget, wedding date, AI chat log | YES, the core payload |
| `pc-theme` | Pages2.jsx:110 | UI theme label, Vietnamese string, default `Sáng` | YES | no | Yes, but values are UI labels; iOS must map unknown values to default |
| `pc-partner` | Me.jsx:43 | Linked partner code string | YES | Low (a code). Product scope says partner-code removal is planned (ADR doc) | Meaningless without backend; owner decision |
| `pc-email` | Pages3.jsx:17,167 | User email | YES | PII | Yes; owner decision (see section 5) |
| `pc-phone` | Pages3.jsx:17 | User phone | YES | PII | Yes; owner decision |
| `pc-blocked` | Pages3.jsx:77 | JSON array of blocked names (strings) | YES | Low | Yes |
| `pc-notif` | Pages3.jsx:64 | JSON object `{event,deal,remind,comm}` booleans | YES | no | Settings only; iOS may ignore (no real push in web) |
| `pc-ref` | Pages3.jsx:149 | Random referral code `PC` + 6 chars, generated per device if missing | YES | Low, but device identity | NO in practice: replace-import overwrites the device's own code; recommend exclude |
| `pc-ai` | ai.js:8 | `{provider, keys:{openai,gemini,claude}, models}` API keys | NO | SECRET | NO, never |
| `pc-last-export` | backup.js:8 | ISO timestamp of last export | NO | no | No (per-device) |
| `pc-backup-prev` | backup.js:7 | `{at, data:{...DATA_KEYS values before import}}` undo snapshot | NO | Contains pc-email/phone/state copy, so PII at rest | No |
| `pc-migrate-prev` | storage.js:8 | Raw state text before last schema migration | NO | PII | No |
| `pc-corrupt-last` | storage.js:9 | Raw unparsable state text | NO | PII (possibly) | No |
| `__pc_test` | storage.js:16 | Transient write probe, removed immediately | NO | no | No |
| `evt` (sessionStorage) | App.jsx:46,52 | "event modal dismissed" flag | NO | no | No (session only) |

Direct `localStorage` use bypassing `storage.js`: App.jsx (sessionStorage), Me.jsx, Pages2.jsx, Pages3.jsx. `More.jsx` and `main.jsx` only mention localStorage in a text FAQ string / not at all (grep: More.jsx:106 is user-facing copy; main.jsx has no storage calls). These bypassers are a porting hazard: an iOS adapter that replaces only `storage.js` will NOT capture them.

Finding F1: `Pages3.jsx:143` ("Xoá vĩnh viễn") calls `localStorage.clear()`, which also deletes `pc-ai` (AI keys), `pc-backup-prev` (the undo snapshot), `pc-migrate-prev`, `pc-corrupt-last` and `pc-last-export`. `Backup.jsx` wipe (`clearAppData`) deliberately keeps AI keys and says so. Inconsistent, and the permanent-delete path destroys the rollback snapshot.

### State object keys present in code (`initialState`, storage.js:18)

`schemaVersion, name, partnerName, weddingDate, region, budget, done, extraTasks, picks, favs, compare, guests, spent, streak, lastCheckin, points, chat, memory, quotes, comms, votes, diary, posts`.

Also written at runtime but NOT in `initialState`: `pending` (AskHoa.jsx / Home.jsx:25, a transient string handed from Home to the chat page). It is persisted via `saveState` and carried in exports (it is not stripped). Gap G9.

## 2. Portable JSON contract

### 2.1 Two versions, kept distinct

| Name | Where | Current value | Meaning | Who bumps it |
|---|---|---|---|---|
| `version` (backup-format version, a.k.a. BACKUP_VERSION) | top level of the file | 1 | Shape of the envelope (`app`, `data` map of key -> string) | Only when the envelope shape changes |
| `schemaVersion` (internal) | top level (informational copy, backup.js:16) AND inside the state JSON string | 2 | Shape of the plan state object, drives `MIGRATIONS` | When state fields change (additive only by policy, storage.js:3) |

`parseBackup` gates on `version` (rejects `> 1` and `< 1`, backup.js:52-53) and, separately, on the `schemaVersion` inside the state string (backup.js:64). The top-level `schemaVersion` is never read by `parseBackup`; it is informational only. Keep it that way, or treat it as advisory.

### 2.2 What a v1 file is (exactly)

```json
{
  "app": "plan-cuoi",
  "version": 1,
  "schemaVersion": 2,
  "exportedAt": "2026-11-13T09:00:00.000Z",
  "data": {
    "plancuoi-state-v1": "<STRING: JSON.stringify(state)>",
    "pc-theme": "Sáng",
    "pc-partner": "...",
    "pc-email": "...",
    "pc-phone": "...",
    "pc-blocked": "[\"name\"]",
    "pc-notif": "{\"event\":true,...}",
    "pc-ref": "PCABC123"
  }
}
```

Facts verified in code:
- Every value in `data` is a STRING (the raw localStorage text). The state is double-encoded JSON. `parseBackup` rejects non-string values for any known key (backup.js:56). iOS must write the same double-encoded form, or the web app rejects it.
- Only keys present in `DATA_KEYS` are read; absent keys are simply omitted on export (`get(k) !== null`, backup.js:15) and unknown keys on import are silently ignored (backup.js:56 loops over `DATA_KEYS`, not over the file).
- Only `plancuoi-state-v1` is mandatory (backup.js:57).
- `schemaVersion` top-level and `exportedAt` are not required by `parseBackup`. The fixture in `tests/backup.spec.js:13` is the minimal v1 file: `{app, version:1, exportedAt, data:{state-key: string}}` with a state that has no `schemaVersion`.

### 2.3 Proof that v1 files stay importable

1. `BACKUP_VERSION = 1` and the accept rule is `1 <= version <= 1` (backup.js:52-53). Do NOT bump `BACKUP_VERSION` for schema changes; a bump makes every old web build reject new files (backup.js:52 message "mới hơn").
2. A state with no `schemaVersion` is treated as 1 (`Number(s.schemaVersion) || 1`, storage.js:37) and passed through `MIGRATIONS[1]` which only adds fields (storage.js:32). `parseBackup` calls `migrateState` (backup.js:65), so older states are lifted to the current schema before preview and before write.
3. Test evidence exists: `tests/backup.spec.js` 'valid import into empty app' uses a v1 file whose state lacks `schemaVersion` (not executed by me; read only).
4. Lossy behaviours on v1 import (see G3/G4): guests without string `n` are silently dropped by `migrateState` (storage.js:47), non-object `extraTasks` entries dropped (storage.js:46), `budget` non-numeric string rejected at parse time (backup.js:63).

Rule for any future writer (including iOS): emit `app:"plan-cuoi"`, `version:1`, `data` values as strings, state with `schemaVersion` set, and only add fields.

### 2.4 State object, field by field (as actually present in code)

| Field | Type | Default | Validated at parse (backup.js) | Normalised by migrateState | Notes |
|---|---|---|---|---|---|
| schemaVersion | number | 2 | must be <= 2 (L64) | forced to 2 | |
| name, partnerName, weddingDate, region | string | '', '', '', 'TP.HCM' | no | no | weddingDate is `YYYY-MM-DD` from `<input type=date>` (Me.jsx:103); not validated |
| budget | number | 0 | must be number if present (L63) | coerced if not finite | Set via `+e.target.value` |
| done | map string -> bool | {} | must be plain object | reset to {} if wrong type | keys are task ids (e.g. `t1` in tests) |
| extraTasks | list of `{title, date}` | [] | list | non-objects filtered | `date` is a day key from Prep.jsx (`key(sel)`, format UNVERIFIED) |
| picks | map vendorType -> vendorId | {} | object | reset | ids refer to the built-in vendor catalogue shipped in the app (not in the file): a catalogue difference between web and iOS builds would orphan picks (UNVERIFIED that catalogue is static) |
| favs, compare | list (numbers per tests) | [] | list | reset | element type not validated; same catalogue-id caveat |
| guests | list of `{n:string, side:string, ok:boolean}` | [] | list (items not checked) | items without string `n` DROPPED | Code only ever writes `n`, `side` ('Nhà trai' / 'Nhà gái' / 'Chung'), `ok` (Tools.jsx:33, Pages3.jsx:372). Optional `status`, `count`, `note`, `phone` are NOT present anywhere in current code (grep). The comment in storage.js:31 says "trạng thái chi tiết là trường tuỳ chọn" but nothing implements it. Proposed contract: unknown guest fields MUST be preserved on round-trip (migrate keeps whole object, so yes, verified: only `n` is checked). Proposed optional fields: `status` (string enum, e.g. invited/confirmed/declined), `count` (integer >= 1), `note` (string), `phone` (string, PII). Mapping rule: if `status` absent, derive from `ok`. |
| spent | map string -> string | {} | object | reset | Values are STRINGS from `e.target.value` (Tools.jsx:20), not numbers. iOS must accept string or number and sum with `Number()` |
| streak, points | number | 0 | no | no | |
| lastCheckin | string | '' | no | no | Compared with a locale/today string (format UNVERIFIED) |
| chat | list of `{r:'u'|'a', t:string}` | [] | list | reset | May contain AI replies (content privacy); merge keeps current chat only |
| memory | list of `{key,label,val}` (shape from AskHoa.jsx:92, UNVERIFIED fully) | [] | NOT validated at parse (omitted from list at L61) | reset if not array | |
| quotes | list of `{id,name,date,status}` | [] | list | reset | `date` is a vi-VN locale string (`toLocaleDateString('vi-VN')`), not ISO: locale-dependent, parse carefully on iOS (Docs.jsx:110) |
| comms | list | [] | list | reset | No writer found in `src` (grep); element shape UNKNOWN |
| votes | list of `{id:number(Date.now), t, a, b, va, vb}` | [] | list | reset | Pages2.jsx:237 |
| diary | list of `{id:number, d:string(vi-VN date), txt}` | [] | list | reset | Pages2.jsx:263 |
| posts | list of `{id, t, b, c, d, cm?:string[]}` | [] | list | reset | Pages3.jsx:223,251; `cm` optional comments |
| pending | string (transient) | absent | no | no | not part of `initialState`, should not be exported |

IDs: `votes/diary/posts` use `Date.now()` ids; collisions across devices are unlikely but possible (G6).

## 3. Validation, migration, preview, merge vs replace, duplicates

Verified existing behaviour:

| Step | Exists today? | Evidence |
|---|---|---|
| Size limit 5 MB | Yes. UI checks `f.size` (Backup.jsx:15) and `parseBackup` checks `size` param (defaults to char count, not bytes, backup.js:45) | |
| JSON syntax / object / `app` id / numeric `version` / range | Yes | backup.js:47-53 |
| `data` map and string values, mandatory state key | Yes | backup.js:54-57 |
| Types of list/map fields, budget number | Yes (partial list, see `memory`, `compare` handled; `memory` omitted) | backup.js:61-63 |
| Too-new schemaVersion rejection | Yes | backup.js:64 |
| Migration of old state before apply | Yes (additive only) | backup.js:65, storage.js:30-50 |
| Preview with counts, current vs incoming | Yes | `summarize`, Backup.jsx:55-62 |
| Nothing written before user confirms | Yes (test 'chưa ghi trước khi xác nhận') | tests/backup.spec.js |
| Replace needs confirm when data exists | Yes | Backup.jsx:23 |
| Merge | Yes | `mergeState`, backup.js:72 |
| Undo (single level) | Yes | `applyBackup` writes `pc-backup-prev` first; `restorePrevious` |

Merge semantics (as coded): lists `guests, extraTasks, favs, compare, quotes, comms, votes, diary, posts` = current + incoming items not already present by exact `JSON.stringify` equality (backup.js:70). Maps `done, picks, spent`: current wins per key. Scalars `name, partnerName, weddingDate, region, budget`: current wins if truthy. `chat`: current if non-empty else incoming. Other keys (`memory, points, streak, lastCheckin, schemaVersion, pending`) come from `{...inc, ...cur}`, so CURRENT wins whenever it has the key (always, since state is initialised); `memory` is therefore NOT merged. Non-state keys (theme, email...) in merge mode: existing values kept; incoming values only used for keys the device lacks (backup.js:90 sets `next[k]=before[k]` only if present).

Replace semantics: writes every key in the file, and REMOVES any `DATA_KEYS` key absent from the file (backup.js:94). A minimal v1 file therefore wipes the device's email/phone/theme.

Duplicate handling gaps:
- Guests have no identity key. Two guests `{n:'An'}` with different `ok` are both kept on merge (exact-equality dedupe only), and a guest edited on one platform becomes a duplicate on the other.
- The same-named entity with minor edits duplicates; there is no "update existing" path.

Gaps (see section 8 for the list): G1-G14.

## 4. Failure and recovery

| Scenario | Today | Verdict |
|---|---|---|
| Corrupt file (bad JSON, wrong app, missing data) | Rejected in `parseBackup` with message; no write | Verified; tests exist |
| Too-new backup `version` | Rejected, message asks to update the app | Verified (backup.js:52, test 'newer version') |
| Too-new inner `schemaVersion` | Rejected at parse (backup.js:64) | Verified |
| Too-new data already in storage (`loadState`) | status `too-new`, app goes read-only (no saves) (store.jsx:11-14). But the returned state is the raw un-normalised object (storage.js:39), so UI may crash on missing arrays (UNVERIFIED, no test found) | Partially covered |
| Corrupt local state | Raw text copied to `pc-corrupt-last`, state reset (storage.js:59-62). Caveat: a LATER corruption overwrites the earlier `pc-corrupt-last` and the next save overwrites the live key; no UI to restore it (UNVERIFIED: not found in pages) | Gap G10 |
| Write fails during import (quota, exception) | All DATA_KEYS reverted to `before`; error shown (backup.js:96-98) | Verified for thrown/false-return writes |
| Process killed / tab closed / app suspended mid-import | NOT handled: writes are sequential with no commit marker; `pc-backup-prev` exists (written first), so manual undo is possible, but the app does not detect a half-applied import | Gap G5. iOS is more exposed: the OS may suspend/kill the WebView at any time |
| Undo | `restorePrevious` restores keys and removes snapshot; ignores `writeRaw` failures; one level only; each new import overwrites the previous snapshot | Gap G7 |
| Snapshot before migration | `pc-migrate-prev` saved on schema upgrade (storage.js:65) | Verified |

Proposed iOS import protocol (framework-neutral): 1) parse + validate in memory; 2) show preview; 3) write snapshot of all DATA_KEYS (including non-exported local settings) durably; 4) write an `importInProgress` marker `{startedAt, snapshotRef}`; 5) apply all keys; 6) clear marker. On launch, if the marker exists: auto-rollback from snapshot and show a notice. Also keep the last 3 snapshots (rotating) rather than one.

## 5. Secrets policy

Verified in code:
- `DATA_KEYS` (backup.js:6) does NOT contain `pc-ai`; `buildBackup` only reads `DATA_KEYS`; `parseBackup`/`applyBackup` only touch `DATA_KEYS`, so a hostile file cannot inject or overwrite `pc-ai` (unknown keys are ignored, backup.js:56). `tests/backup.spec.js` asserts the export text contains neither `sk-SECRET` nor `pc-ai`, and that keys survive import and wipe. Test was read, not executed by me.
- `ai.js` stores keys in plain `localStorage` (`pc-ai`) and calls providers straight from the client. On iOS, keys must live in the Keychain, never in the JSON, never in logs.
- The chat log (`chat`, `memory`) is in the state and therefore exported; it may include AI replies and personal details the user typed. Not a secret but sensitive.

Sensitive keys that ARE exported (owner decision required):

| Key | Risk | Recommendation (not decided) |
|---|---|---|
| `pc-email`, `pc-phone` | PII in a plaintext, unencrypted file that users will AirDrop/email/store in iCloud | Ask owner: keep (convenience) or exclude. Default suggestion: keep but warn on export screen |
| `pc-ref` | Device-unique referral code; replace-import overwrites the target's own | Suggest exclude from export and from import |
| `pc-partner` | Partner link code with no backend meaning; slated for removal | Suggest exclude |
| Guest `phone` (proposed field) | PII for third parties | Same file-level warning |
| `chat` / `memory` | Private conversation content | Offer "exclude chat" toggle on export (proposal) |

Also: `pc-backup-prev` and `pc-migrate-prev` hold unencrypted PII copies at rest in app storage; acceptable inside the app sandbox but they are never exported (verified). Optional encrypted export (passphrase) is a future option, not present today.

## 6. Platform storage adapter (framework-neutral)

Problem: `loadState()` is synchronous (storage.js:53) and `Provider` calls it in `useState(loadState)` (store.jsx:8). `saveState` is fire-and-forget synchronous. Native storage APIs are generally asynchronous (UNVERIFIED for any specific plugin, since the framework ADR is separate).

Proposed interface (async, string-valued, mirrors localStorage so `DATA_KEYS` semantics stay identical):

```
interface KeyValueStore {
  getItem(key): Promise<string | null>
  setItem(key, value): Promise<void>        // rejects on failure (quota, I/O)
  removeItem(key): Promise<void>
  keys(): Promise<string[]>                 // optional, for diagnostics
  isAvailable(): Promise<boolean>
}
interface SecretStore {                      // pc-ai only; Keychain-class storage on iOS
  get(name): Promise<string|null>; set(name, value): Promise<void>; remove(name): Promise<void>
}
interface FileGateway {                      // export/import transport
  saveText(suggestedName, text): Promise<void>   // share sheet / save dialog / browser download
  pickText(): Promise<{name:string, size:number, text:string} | null>
}
```

Hydrate-before-render design:
1. At startup, before first render, call `await hydrate()`: read all known keys (`STATE_KEY` + `DATA_KEYS` + `pc-ai`) from the adapter into an in-memory synchronous cache (`Map`).
2. Existing sync functions (`readRaw`, `loadState`, `readJSON`, and the direct readers in Me/Pages2/Pages3) read from the cache; render the app only after hydrate resolves (splash/boot gate).
3. Writes go to cache immediately (UI stays synchronous) AND to the adapter via a serialised write queue (coalesce by key, last-write-wins). Surface failure via the existing `saveFailed` flag. Flush the queue on app-background/pause events.
4. Web adapter: `localStorage` (hydrate is a no-op). Native adapter: platform store.
5. Funnel the bypassing pages (Me.jsx, Pages2.jsx, Pages3.jsx, App.jsx) through `storage.js` so no direct `localStorage` remains; otherwise the adapter misses them. Replace `localStorage.clear()` (F1) with an explicit key list.
6. `applyBackup`/`restorePrevious`/`clearAppData` become async or operate on the cache plus awaited flush; the marker protocol in section 4 requires awaiting durable writes.
7. A first-launch migration path from any existing WebView localStorage is out of scope until the framework ADR decides (UNVERIFIED whether iOS wrapper preserves the web origin's storage across app updates).

## 7. Photos and binary data

Current state: JSON backup contains no binary. Grep found no `indexedDB`, no persisted `data:` URLs; `FileReader.readAsDataURL` is used only transiently for AI image input (ai.js:13); `More.jsx:81` has an image file input held in component state (not persisted as far as the grep shows); ADR doc states the Photos module is a placeholder. Therefore nothing binary is lost today, but any future photo feature will be excluded from JSON backup unless designed in.

Limitation: embedding base64 photos in JSON would blow through the 5 MB cap (`MAX_BYTES`) and the localStorage quota (about 5 MB per origin; typical, UNVERIFIED for iOS WebView).

Options (owner/ADR decision):
- A. Photos stay device-local and are explicitly NOT transferred; document it in the UI.
- B. Separate zip bundle: `manifest.json` (the v1 JSON) + `media/` files; transfer via share sheet/Files. Requires a new envelope or a sibling file; import must accept plain v1 JSON too.
- C. Reference-only: state stores photo ids/metadata (`{id, caption, takenAt}`), binaries in IndexedDB/native file storage; export of metadata only.
Recommendation: A for first iOS release, design state fields so C is additive (extra optional keys are preserved by migration).

## 8. Gaps

| ID | Gap | Severity |
|---|---|---|
| G1 | No cross-platform fixtures / contract tests; iOS writer not guarded against shape drift | High |
| G2 | Double-encoded string values make files fragile for non-JS writers; no schema file (JSON Schema) | Medium |
| G3 | `migrateState` silently drops guests lacking string `n` and non-object extraTasks; user not told | High (data loss) |
| G4 | `parseBackup` validates only top-level types; elements of lists unvalidated; `memory` not in list check; `spent` values are strings | Medium |
| G5 | Interrupted import not detectable (no marker); iOS can be killed mid-write | High on iOS |
| G6 | Merge dedupe by exact JSON equality only; no guest identity; edits duplicate; `memory` and counters never merged | Medium |
| G7 | Single-level undo; snapshot overwritten per import; `restorePrevious` ignores write failures | Medium |
| G8 | Replace removes keys absent from file (a minimal v1 file wipes email/phone/theme) | Medium |
| G9 | Transient `pending` persisted/exported; `pc-ref`, `pc-partner` device-specific yet exported | Low-Med |
| G10 | `pc-corrupt-last` has no restore UI and is overwritten on repeat corruption | Low-Med |
| G11 | `Pages3.jsx:143` `localStorage.clear()` deletes AI keys and undo snapshot; inconsistent with Backup wipe (F1) | High |
| G12 | `parseBackup` size check uses string length by default (chars, not bytes); preview crashes into "Invalid Date" if `exportedAt` missing (Backup.jsx:56, UNVERIFIED render outcome) | Low |
| G13 | Too-new local data: read-only mode returns un-normalised state (potential crash, UNVERIFIED) | Medium |
| G14 | Optional guest fields (`status/count/note/phone`) are described in comments but not implemented anywhere; date formats mixed (ISO for weddingDate, vi-VN locale strings for quotes/diary/posts) | Medium |
| G15 | Exported file is unencrypted PII; no export warning | Medium |

## 9. Cross-platform transfer test plan

Fixtures (store under `tests/fixtures/transfer/`; create when implementing, none exist now):

| Fixture | Content | Expected |
|---|---|---|
| `v1-minimal.json` | exactly the `backupText` shape: no top-level schemaVersion, state without schemaVersion | Imports on web and iOS, migrated to schema 2, preview counts correct |
| `v1-full-web-export.json` | real export from current web build with all DATA_KEYS | Round-trips web -> iOS -> web with deep-equal state (ignoring `exportedAt`) |
| `v2-state.json` | `version:1`, inner `schemaVersion:2`, populated incl. quotes/comms/votes/diary/posts, guests with extra fields `status,count,note,phone` | Extra guest fields preserved byte-for-byte through import and re-export |
| `corrupt-*.json` | truncated JSON; `app` wrong; `data` missing; value not string; state not object; list field is object | Each rejected with message, storage unchanged |
| `too-new-backup.json` | `version:2` | Rejected, storage unchanged |
| `too-new-schema.json` | `version:1`, inner `schemaVersion:3` | Rejected, storage unchanged |
| `oversize.json` | > 5 MB | Rejected |
| `secrets-leak.json` | file that contains a `pc-ai` entry in `data` | `pc-ai` ignored, existing keys untouched, never written |
| `guest-nameless.json` | guest without `n` | Currently dropped (documents G3); decide expected behaviour |

Tests:
1. Round trip: web export -> iOS import (replace) -> iOS export -> web import: states equal.
2. Merge: both directions; verify counts, no loss, document duplicate behaviour (G6).
3. Secrets: seed `pc-ai` with a sentinel on each platform; assert exported text contains neither the sentinel nor `pc-ai`; assert import of `secrets-leak.json` leaves `pc-ai` unchanged; assert permanent-delete path behaviour after F1 is fixed.
4. Interruption: kill the app after N writes in a replace import (fault injection in the adapter); on relaunch the state equals the pre-import snapshot (needs G5 fix).
5. Quota/write failure injection: adapter `setItem` rejects at the k-th key; state fully rolled back.
6. Hydrate: app does not render before hydrate resolves; writes before hydrate are impossible; background-flush persists the last edit.
7. Locale: parse `quotes.date` / `diary.d` from a vi-VN formatted string on iOS regardless of device locale.
8. Real Safari/WKWebView size: import a ~4.9 MB file, confirm no quota failure (UNVERIFIED limit).
9. Existing `tests/backup.spec.js` must stay green after any storage change (read only here; not run).

## 10. Open owner decisions

1. Export `pc-email`, `pc-phone`: keep, exclude, or toggle.
2. Drop `pc-ref` and `pc-partner` from the contract.
3. Photo strategy (A/B/C).
4. Whether iOS defines guest `status/count/note/phone` now (affects web schema; additive, schemaVersion 3 with migration `2 -> 3`).
5. Whether to introduce backup `version: 2` later; note it makes older web builds reject new files, so avoid until both platforms ship the reader.
