// Priority 0 data-safety regressions. Native (iOS) storage is simulated with in-memory fakes of
// @capacitor/preferences, the Keychain plugin, @capacitor/filesystem and @capacitor/share,
// injected through initStorage({ native: true, ... }) / shareTextFile(..., deps).
// Run: node --test tests/unit/datasafety.unit.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const web = new Map() // WebView localStorage
globalThis.localStorage = { getItem: (k) => (web.has(k) ? web.get(k) : null), setItem: (k, v) => void web.set(k, String(v)), removeItem: (k) => void web.delete(k), key: (i) => [...web.keys()][i], get length() { return web.size } }

const st = await import('../../src/storage.js')
const b = await import('../../src/backup.js')
const ai = await import('../../src/ai.js')
const sh = await import('../../src/platform/share.js')
const fx = (n) => readFileSync(new URL(`../fixtures/${n}`, import.meta.url), 'utf8')
const KEY = 'plancuoi-state-v1'

// Fake UserDefaults (Preferences). `fail` makes the next calls reject.
function fakePrefs(disk = new Map()) {
  const p = { disk, failInit: false, failWrites: false }
  p.keys = async () => { if (p.failInit) throw new Error('bridge down'); return { keys: [...disk.keys()] } }
  p.get = async ({ key }) => ({ value: disk.has(key) ? disk.get(key) : null })
  p.set = async ({ key, value }) => { if (p.failWrites) throw new Error('disk full'); disk.set(key, value) }
  p.remove = async ({ key }) => { if (p.failWrites) throw new Error('disk full'); disk.delete(key) }
  return p
}
function fakeKeychain(disk = new Map()) {
  return { disk, keys: async () => ({ value: [...disk.keys()] }), get: async ({ key }) => ({ value: disk.get(key) }), set: async ({ key, value }) => void disk.set(key, value), remove: async ({ key }) => void disk.delete(key) }
}
const boot = async (prefs, secure = fakeKeychain(), extra = {}) => st.initStorage({ native: true, prefs, secure, ...extra })

// ---------- D1: permanent delete must not be undoable ----------
test('D1 web: import -> undo works; permanent delete removes undo snapshot and all plan copies', async () => {
  await st.initStorage({ native: false })
  web.clear()
  b.applyBackup(b.parseBackup(fx('backup-v2-current.json')), 'replace')
  b.applyBackup(b.parseBackup(fx('backup-v1-legacy.json')), 'replace')
  assert.ok(b.hasPrevious(), 'undo available after import')
  web.set('pc-migrate-prev', '{"name":"old"}'); web.set('pc-corrupt-last', 'garbage'); web.set('pc-import-pending', 'x')
  const r = await b.wipeAllData()
  assert.ok(r.ok)
  assert.equal(b.hasPrevious(), false, 'undo snapshot removed')
  assert.equal(b.restorePrevious().ok, false, 'undo after delete is refused')
  assert.equal(web.get(KEY), undefined, 'restorePrevious did not resurrect data')
  for (const k of ['pc-backup-prev', 'pc-migrate-prev', 'pc-corrupt-last', 'pc-import-pending', 'pc-last-export']) assert.equal(web.get(k), undefined, k)
})

test('D1 native: delete -> restart -> undo impossible, no resurrection from WebView localStorage', async () => {
  web.clear()
  // Legacy WebView data from before the native store existed
  web.set(KEY, JSON.stringify({ schemaVersion: 2, name: 'Legacy' }))
  const prefs = fakePrefs()
  await boot(prefs)
  assert.equal(JSON.parse(st.readRaw(KEY)).name, 'Legacy', 'first launch copies WebView data once')
  b.applyBackup(b.parseBackup(fx('backup-v2-current.json')), 'replace')
  assert.ok(b.hasPrevious())
  ai.saveAi({ provider: 'gemini', keys: { gemini: 'TESTKEY-not-real-1' }, models: {} })
  const r = await b.wipeAllData(); ai.clearAi(); await st.flushStorage()
  assert.ok(r.ok)
  assert.deepEqual([...prefs.disk.keys()].filter((k) => k !== st.NATIVE_IMPORTED_KEY), [], 'native store empty except the import marker')
  assert.equal(web.get(KEY), undefined, 'WebView copy removed too')
  // restart
  web.set(KEY, JSON.stringify({ schemaVersion: 2, name: 'Stale' })) // even if something stale reappears
  await boot(prefs)
  assert.equal(st.readRaw(KEY), null, 'no resurrection after restart')
  assert.equal(b.hasPrevious(), false)
  assert.equal(b.restorePrevious().ok, false)
})

test('D1 native: existing install (data, no marker) is not overwritten by WebView copy', async () => {
  web.clear(); web.set(KEY, '{"name":"webview"}')
  const prefs = fakePrefs(new Map([[KEY, '{"name":"native"}']]))
  await boot(prefs)
  assert.equal(JSON.parse(st.readRaw(KEY)).name, 'native')
  assert.ok(prefs.disk.has(st.NATIVE_IMPORTED_KEY))
})

test('D1 native: undo that fails to write keeps the snapshot so it can be retried', async () => {
  web.clear()
  const prefs = fakePrefs()
  await boot(prefs)
  b.applyBackup(b.parseBackup(fx('backup-v2-current.json')), 'replace'); await st.flushStorage()
  const before = st.readRaw(KEY)
  b.applyBackup(b.parseBackup(fx('backup-v1-legacy.json')), 'replace'); assert.ok(await st.flushStorage())
  prefs.failWrites = true
  const r1 = await b.undoImport()
  assert.equal(r1.ok, false, 'failed undo is reported')
  assert.ok(prefs.disk.has('pc-backup-prev'), 'snapshot still on disk after failed undo')
  prefs.failWrites = false
  await boot(prefs) // restart after the failure
  assert.ok(b.hasPrevious(), 'undo still offered after restart')
  const r2 = await b.undoImport()
  assert.ok(r2.ok, 'retry succeeds')
  assert.equal(prefs.disk.get(KEY), before, 'data restored on disk')
  assert.equal(prefs.disk.has('pc-backup-prev'), false, 'snapshot removed only after successful undo')
})

// ---------- D4: native init / write failure ----------
test('D4 init failure: no fallback store, writes refused, existing data untouched', async () => {
  web.clear(); web.set(KEY, '{"name":"webview-should-not-be-used"}')
  const prefs = fakePrefs(new Map([[KEY, '{"schemaVersion":2,"name":"Keep"}']]))
  prefs.failInit = true
  const r = await boot(prefs)
  assert.equal(r.error, true)
  assert.equal(st.storageStatus(), 'failed')
  assert.equal(st.writeRaw(KEY, '{"name":"overwrite"}'), false, 'write reports failure')
  assert.equal(st.readRaw(KEY), null, 'does not read the WebView fallback')
  assert.equal(web.get(KEY), '{"name":"webview-should-not-be-used"}', 'WebView store not written')
  assert.equal(st.loadState().status, 'unavailable')
  assert.equal(prefs.disk.get(KEY), '{"schemaVersion":2,"name":"Keep"}', 'native data preserved')
  // recover: next launch works
  prefs.failInit = false
  const r2 = await boot(prefs)
  assert.ok(!r2.error); assert.equal(st.storageStatus(), 'ok')
  assert.equal(JSON.parse(st.readRaw(KEY)).name, 'Keep')
})

test('D4 init hang: times out into the failed state instead of a blank screen', async () => {
  const prefs = fakePrefs(); prefs.keys = () => new Promise(() => {})
  const r = await boot(prefs, fakeKeychain(), { timeoutMs: 30 })
  assert.equal(r.error, true); assert.equal(st.storageStatus(), 'failed')
})

test('D4 write failure is reported to listeners and clears after a successful rewrite', async () => {
  const prefs = fakePrefs(); await boot(prefs)
  const seen = []; const off = st.onWriteStatus((failed) => seen.push(failed))
  prefs.failWrites = true
  st.writeRaw(KEY, '{"a":1}'); await st.flushStorage()
  assert.equal(st.nativeWriteFailedFlag(), true); assert.deepEqual(seen, [true])
  assert.equal(st.writeRaw(KEY, '{"a":2}'), false, 'later writes report failure while store is failing')
  await st.flushStorage()
  prefs.failWrites = false
  st.writeRaw(KEY, '{"a":3}'); await st.flushStorage()
  assert.equal(st.nativeWriteFailedFlag(), false); assert.equal(seen.at(-1), false)
  assert.equal(prefs.disk.get(KEY), '{"a":3}')
  off()
})

test('D4 wipe reports failure when the native delete fails', async () => {
  const prefs = fakePrefs(new Map([[KEY, '{"name":"x"}']])); await boot(prefs)
  prefs.failWrites = true
  const r = await b.wipeAllData()
  assert.equal(r.ok, false)
  prefs.failWrites = false
})

// ---------- D5: malformed backups rejected before touching data ----------
const wrap = (data, over = {}) => JSON.stringify({ app: 'plan-cuoi', version: 1, exportedAt: '2026-01-01T00:00:00Z', data, ...over })
const okState = JSON.stringify({ schemaVersion: 2, name: 'X' })
for (const [name, text, re] of [
  ['malformed JSON', '{"app":"plan-cuoi",', /JSON/],
  ['empty file', '', /JSON/],
  ['missing version', JSON.stringify({ app: 'plan-cuoi', data: { [KEY]: okState } }), /phiên bản/],
  ['missing data', JSON.stringify({ app: 'plan-cuoi', version: 1 }), /dữ liệu/],
  ['missing plan', wrap({ 'pc-theme': 'Sáng' }), /kế hoạch/],
  ['plan not JSON', wrap({ [KEY]: 'nope' }), /hỏng/],
  ['guests not a list', wrap({ [KEY]: JSON.stringify({ guests: 'a' }) }), /danh sách/],
  ['budget is text', wrap({ [KEY]: JSON.stringify({ budget: '5' }) }), /số/],
  ['pc-notif not JSON', wrap({ [KEY]: okState, 'pc-notif': 'not json' }), /pc-notif/],
  ['pc-notif wrong type', wrap({ [KEY]: okState, 'pc-notif': '[1,2]' }), /pc-notif/],
  ['pc-blocked not a list', wrap({ [KEY]: okState, 'pc-blocked': '{"a":1}' }), /pc-blocked/],
  ['pc-blocked bad items', wrap({ [KEY]: okState, 'pc-blocked': '[{"x":1}]' }), /pc-blocked/],
  ['pc-theme too long', wrap({ [KEY]: okState, 'pc-theme': 'x'.repeat(200) }), /pc-theme/],
  ['unsupported version 0', wrap({ [KEY]: okState }, { version: 0 }), /không được hỗ trợ/],
  ['newer backup version', wrap({ [KEY]: okState }, { version: 9 }), /mới hơn/],
]) {
  test(`D5 rejects ${name} and leaves data untouched`, async () => {
    await st.initStorage({ native: false }); web.clear(); web.set(KEY, '{"schemaVersion":2,"name":"Mine"}')
    const r = b.parseBackup(text)
    assert.ok(r.error, 'must be rejected'); assert.match(r.error, re)
    assert.equal(web.get(KEY), '{"schemaVersion":2,"name":"Mine"}')
  })
}
test('D5 safe readers tolerate corrupt stored values', () => {
  assert.deepEqual(st.readJSONAs('missing', 'object', { a: 1 }), { a: 1 })
  web.set('pc-notif', 'not json'); assert.deepEqual(st.readJSONAs('pc-notif', 'object', { d: 1 }), { d: 1 })
  web.set('pc-notif', '[1]'); assert.deepEqual(st.readJSONAs('pc-notif', 'object', { d: 1 }), { d: 1 })
  web.set('pc-blocked', '{"x":1}'); assert.deepEqual(st.readJSONAs('pc-blocked', 'array', []), [])
  web.set('pc-blocked', '["a"]'); assert.deepEqual(st.readJSONAs('pc-blocked', 'array', []), ['a'])
})

// ---------- D2: native export reports real outcome ----------
function fakeShareDeps({ shareResult = 'completed', writeFails = false, corrupt = false } = {}) {
  const files = new Map(); const log = []
  const Filesystem = {
    writeFile: async ({ path, data }) => { if (writeFails) throw new Error('no space'); files.set(path, corrupt ? data.slice(0, 5) : data); return { uri: 'file:///cache/' + path } },
    readFile: async ({ path }) => { if (!files.has(path)) throw new Error('missing'); return { data: files.get(path) } },
    deleteFile: async ({ path }) => { files.delete(path); log.push('deleted:' + path) },
  }
  const Share = { share: async (o) => { log.push('share:' + o.files[0]); if (shareResult === 'canceled') throw new Error('Share canceled'); if (shareResult === 'error') throw new Error('Error sharing item'); return { activityType: 'com.apple.DocumentManagerUICore.SaveToFiles' } } }
  return { deps: { Filesystem, Directory: { Cache: 'CACHE' }, Encoding: { UTF8: 'utf8' }, Share }, files, log }
}

test('D2 success only after share completes; exported file content matches; temp file removed', async () => {
  const f = fakeShareDeps(); let captured = null
  f.deps.Share.share = async (o) => { captured = f.files.get('b.json'); f.log.push('share:' + o.files[0]); return {} }
  const r = await sh.shareTextFile('b.json', '{"app":"plan-cuoi"}', f.deps)
  assert.deepEqual(r, { ok: true })
  assert.equal(captured, '{"app":"plan-cuoi"}', 'file handed to Share contains the backup')
  assert.equal(f.files.size, 0, 'temp file with personal data deleted')
})
test('D2 cancel is not success', async () => {
  const f = fakeShareDeps({ shareResult: 'canceled' })
  const r = await sh.shareTextFile('b.json', 'x', f.deps)
  assert.equal(r.ok, false); assert.equal(r.canceled, true); assert.equal(f.files.size, 0)
})
test('D2 share error / write error / corrupt write are failures', async () => {
  for (const opt of [{ shareResult: 'error' }, { writeFails: true }, { corrupt: true }]) {
    const f = fakeShareDeps(opt)
    const r = await sh.shareTextFile('b.json', '{"long":"content here"}', f.deps)
    assert.equal(r.ok, false, JSON.stringify(opt)); assert.ok(!r.canceled); assert.ok(r.error)
    assert.equal(f.files.size, 0)
    if (opt.writeFails || opt.corrupt) assert.ok(!f.log.some((l) => l.startsWith('share:')), 'never shares a bad file')
  }
})
test('D2 downloadBackup (native) sets last-export only on success', async () => {
  const prefs = fakePrefs(new Map([[KEY, okState]])); await boot(prefs)
  globalThis.window = { Capacitor: { isNativePlatform: () => true } }
  try {
    const bad = fakeShareDeps({ shareResult: 'canceled' })
    const r1 = await b.downloadBackup(bad.deps)
    assert.equal(r1.ok, false); assert.equal(b.lastExport(), null)
    const good = fakeShareDeps()
    const r2 = await b.downloadBackup(good.deps)
    assert.equal(r2.ok, true); assert.ok(b.lastExport())
    assert.ok(good.log.some((l) => l.startsWith('share:file:///cache/plan-cuoi-backup-')))
  } finally { delete globalThis.window }
})
