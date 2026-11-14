// Chạy: node --test tests/unit/draft.unit.mjs
// Hợp đồng bản nháp "Thông tin cưới": tách khỏi dữ liệu kế hoạch, có phiên bản, không vào bản sao lưu, bị xoá khi xoá dữ liệu.
import test from 'node:test'
import assert from 'node:assert/strict'

const store = new Map()
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => void store.set(k, String(v)), removeItem: (k) => void store.delete(k), key: (i) => [...store.keys()][i], get length() { return store.size } }
const st = await import('../../src/storage.js')
const d = await import('../../src/draft.js')
const b = await import('../../src/backup.js')

const DATA = { name: 'TEST-Draft An', weddingDate: '2027-05-01', region: 'Hà Nội', budget: '300000000' }

test('draft is written to its own key and never touches the plan state', () => {
  store.clear()
  st.saveState({ ...st.initialState(), name: 'TEST-Committed' })
  const before = store.get(st.STATE_KEY)
  assert.ok(d.writeInfoDraft(DATA))
  assert.equal(store.get(st.STATE_KEY), before, 'plan state unchanged by draft write')
  const raw = JSON.parse(store.get(d.INFO_DRAFT_KEY))
  assert.equal(raw.v, d.INFO_DRAFT_VERSION); assert.deepEqual(raw.data, DATA); assert.ok(raw.at)
  assert.deepEqual(d.readInfoDraft(), DATA, 'exact draft restored')
})

test('corrupt, wrong-version and wrong-shape drafts are discarded (and removed)', () => {
  for (const raw of ['{bad json', JSON.stringify({ v: 99, data: DATA }), JSON.stringify({ v: 1, data: [] }), JSON.stringify({ v: 1, data: { ...DATA, name: { x: 1 } } }), JSON.stringify(null)]) {
    store.clear(); store.set(d.INFO_DRAFT_KEY, raw)
    assert.equal(d.readInfoDraft(), null, raw)
    assert.equal(store.has(d.INFO_DRAFT_KEY), false, 'invalid draft removed: ' + raw)
  }
  store.clear(); assert.equal(d.readInfoDraft(), null, 'no draft -> null')
})

test('numeric fields from older drafts are normalised to strings', () => {
  assert.deepEqual(d.parseInfoDraft(JSON.stringify({ v: 1, data: { name: 'A', weddingDate: '', region: 'TP.HCM', budget: 5 } })), { name: 'A', weddingDate: '', region: 'TP.HCM', budget: '5' })
  assert.deepEqual(d.parseInfoDraft(JSON.stringify({ v: 1, data: { name: 'A' } })), { name: 'A', weddingDate: '', region: '', budget: '' })
})

test('validation: name length, real calendar date, non-negative finite budget', () => {
  assert.deepEqual(d.validateInfo(DATA), {})
  assert.deepEqual(d.validateInfo({ ...DATA, weddingDate: '', budget: '' }), {})
  assert.ok(d.validateInfo({ ...DATA, name: 'x'.repeat(d.NAME_MAX + 1) }).name)
  assert.ok(d.validateInfo({ ...DATA, weddingDate: '2027-02-30' }).weddingDate)
  assert.ok(d.validateInfo({ ...DATA, weddingDate: '01/05/2027' }).weddingDate)
  assert.ok(d.validateInfo({ ...DATA, budget: '-1' }).budget)
  assert.ok(d.validateInfo({ ...DATA, budget: 'abc' }).budget)
  assert.ok(d.validateInfo({ ...DATA, budget: '1e20' }).budget)
  assert.deepEqual(d.infoPatch({ ...DATA, name: '  TEST  ' }), { name: 'TEST', weddingDate: '2027-05-01', region: 'Hà Nội', budget: 300000000 })
  assert.equal(d.infoPatch({ ...DATA, budget: '' }).budget, 0)
})

test('sameInfo compares form values with committed state', () => {
  const s = { ...st.initialState(), name: 'A', weddingDate: '2027-05-01', region: 'Hà Nội', budget: 5 }
  assert.ok(d.sameInfo(d.infoFromState(s, 'TP.HCM'), { name: 'A', weddingDate: '2027-05-01', region: 'Hà Nội', budget: '5' }))
  assert.ok(!d.sameInfo(d.infoFromState(s, 'TP.HCM'), { name: 'B', weddingDate: '2027-05-01', region: 'Hà Nội', budget: '5' }))
})

test('draft is not exported in a backup but is removed by wipe', async () => {
  store.clear()
  st.saveState({ ...st.initialState(), name: 'TEST-Committed' })
  d.writeInfoDraft(DATA)
  const out = b.buildBackup()
  const text = typeof out === 'string' ? out : JSON.stringify(out)
  assert.ok(text.includes('TEST-Committed'), 'backup has committed data')
  assert.ok(!text.includes(d.INFO_DRAFT_KEY) && !text.includes('TEST-Draft An'), 'draft not in backup')
  assert.ok(!b.DATA_KEYS.includes(d.INFO_DRAFT_KEY))
  assert.ok(b.WIPE_KEYS.includes(d.INFO_DRAFT_KEY))
  assert.ok((await b.wipeAllData()).ok)
  assert.equal(store.has(d.INFO_DRAFT_KEY), false)
})

test('native: draft persists through the native store; failed native store refuses draft writes', async () => {
  const prefsMap = new Map()
  const prefs = { keys: async () => ({ keys: [...prefsMap.keys()] }), get: async ({ key }) => ({ value: prefsMap.has(key) ? prefsMap.get(key) : null }), set: async ({ key, value }) => void prefsMap.set(key, value), remove: async ({ key }) => void prefsMap.delete(key) }
  const secure = { keys: async () => ({ value: [] }), get: async () => ({ value: null }), set: async () => {}, remove: async () => {} }
  await st.initStorage({ native: true, prefs, secure })
  assert.ok(d.writeInfoDraft(DATA)); assert.ok(await st.flushStorage())
  await st.initStorage({ native: true, prefs, secure }) // "relaunch": cache rebuilt from native store
  assert.deepEqual(d.readInfoDraft(), DATA, 'draft survives relaunch')
  const bad = { keys: async () => { throw new Error('down') } }
  await st.initStorage({ native: true, prefs: bad, secure, timeoutMs: 50 })
  assert.equal(d.writeInfoDraft(DATA), false, 'no silent fallback to temporary storage')
  assert.equal(d.readInfoDraft(), null)
  await st.initStorage({ native: false })
})
