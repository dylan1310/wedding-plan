// Chạy: node --test tests/unit/backup.unit.mjs  (dùng chung fixture với iOS/web)
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const store = new Map()
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => void store.set(k, String(v)), removeItem: (k) => void store.delete(k), key: (i) => [...store.keys()][i], get length() { return store.size } }
const b = await import('../../src/backup.js')
const fx = (n) => readFileSync(new URL(`../fixtures/${n}`, import.meta.url), 'utf8')

test('v1 legacy: migrates, keeps nameless guest', () => {
  const r = b.parseBackup(fx('backup-v1-legacy.json'))
  assert.ok(!r.error, r.error)
  assert.equal(r.state.schemaVersion, 2)
  assert.equal(r.state.guests.length, 3)
  assert.equal(r.state.guests[1].n, '(không tên)')
})
test('v2 current parses', () => { const r = b.parseBackup(fx('backup-v2-current.json')); assert.ok(!r.error); assert.equal(r.state.partnerName, 'Bo') })
test('rejects state too new', () => assert.match(b.parseBackup(fx('backup-state-too-new.json')).error, /mới hơn/))
test('rejects version too new', () => assert.match(b.parseBackup(fx('backup-version-too-new.json')).error, /mới hơn/))
test('rejects wrong app', () => assert.match(b.parseBackup(fx('backup-wrong-app.json')).error, /không phải/))
test('rejects corrupt JSON', () => assert.ok(b.parseBackup(fx('backup-corrupt.json')).error))
test('secret key never imported', () => {
  const r = b.parseBackup(fx('backup-secret-leak.json'))
  assert.ok(!r.error); assert.ok(!('pc-ai' in r.data))
  store.clear(); assert.ok(b.applyBackup(r, 'replace').ok)
  assert.equal(store.get('pc-ai'), undefined)
})
test('export never contains pc-ai', () => {
  store.set('pc-ai', '{"key":"sk-SECRET"}'); store.set('plancuoi-state-v1', '{"schemaVersion":2}')
  assert.ok(!JSON.stringify(b.buildBackup()).includes('sk-SECRET'))
})
test('replace is reversible; merge keeps current and adds new, no duplicates', () => {
  store.clear()
  b.applyBackup(b.parseBackup(fx('backup-v2-current.json')), 'replace')
  const before = store.get('plancuoi-state-v1')
  assert.ok(!b.importInterrupted())
  b.applyBackup(b.parseBackup(fx('backup-v1-legacy.json')), 'merge')
  const m = JSON.parse(store.get('plancuoi-state-v1'))
  assert.equal(m.name, 'An'); assert.equal(m.guests.filter((g) => g.n === 'Bình').length, 1); assert.equal(m.memory.length, 1)
  assert.ok(b.restorePrevious().ok)
  assert.equal(store.get('plancuoi-state-v1'), before)
})
test('interrupted import is detected', () => { store.set('pc-import-pending', 'x'); assert.ok(b.importInterrupted()); store.delete('pc-import-pending') })
test('round trip export -> parse', () => {
  store.clear(); b.applyBackup(b.parseBackup(fx('backup-v2-current.json')), 'replace')
  const r = b.parseBackup(JSON.stringify(b.buildBackup())); assert.ok(!r.error); assert.equal(r.state.guests.length, 2)
})
test('clearAppData (Backup wipe) keeps AI keys; clearAi removes them', async () => {
  store.clear(); store.set('plancuoi-state-v1', '{"schemaVersion":2}'); store.set('pc-ai', '{"keys":{"gemini":"TESTKEY"}}')
  b.clearAppData()
  assert.equal(store.get('plancuoi-state-v1'), undefined); assert.ok(store.get('pc-ai'))
  const ai = await import('../../src/ai.js')
  ai.clearAi(); assert.equal(store.get('pc-ai'), undefined)
})
