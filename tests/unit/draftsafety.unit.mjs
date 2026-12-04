// Chạy: node --test tests/unit/draftsafety.unit.mjs
// Bản nháp "Thông tin cưới" (pc-draft-info) và các đường sao lưu: không rò ra bản sao lưu, không được nhập lại
// từ bản sao lưu (kể cả v1 cũ có chèn khoá nháp), không lọt vào bản chụp hoàn tác, bị xoá khi xoá dữ liệu
// và khi nhập / hoàn tác nhập thành công (quyết định của chủ app 2026-11-14; nhập lỗi thì giữ nháp);
// khoá AI và bản chụp hoàn tác giữ nguyên hành vi đã có.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const store = new Map()
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => void store.set(k, String(v)), removeItem: (k) => void store.delete(k), key: (i) => [...store.keys()][i], get length() { return store.size } }
const st = await import('../../src/storage.js')
const d = await import('../../src/draft.js')
const b = await import('../../src/backup.js')
const fx = (n) => readFileSync(new URL(`../fixtures/${n}`, import.meta.url), 'utf8')

const DRAFT = { name: 'TEST-Nháp Bình', weddingDate: '2027-06-02', region: 'Hà Nội', budget: '123000000' }
const AI = '{"keys":{"gemini":"TEST-AI-KEY"}}'
const PREV = 'pc-backup-prev'

function seed() {
  store.clear()
  st.saveState({ ...st.initialState(), name: 'TEST-Đã lưu', guests: [{ n: 'TEST-Khách', side: 'Nhà gái', ok: true }] })
  store.set('pc-ai', AI)
  assert.ok(d.writeInfoDraft(DRAFT))
}

test('export: draft never reaches the backup; plan data and no AI key', () => {
  seed()
  const text = JSON.stringify(b.buildBackup())
  assert.ok(text.includes('TEST-Đã lưu') && text.includes('TEST-Khách'), 'committed data exported')
  assert.ok(!text.includes(d.INFO_DRAFT_KEY) && !text.includes('TEST-Nháp Bình'), 'draft not exported')
  assert.ok(!text.includes('TEST-AI-KEY'), 'AI key not exported')
})

test('import of a legacy v1 backup with a forged draft key does not restore a draft', () => {
  const legacy = JSON.parse(fx('backup-v1-legacy.json'))
  assert.equal(legacy.version, 1)
  legacy.data[d.INFO_DRAFT_KEY] = JSON.stringify({ v: 1, at: '2020-01-01T00:00:00Z', data: { ...DRAFT, name: 'TEST-Nháp giả' } })
  const r = b.parseBackup(JSON.stringify(legacy))
  assert.ok(!r.error, r.error)
  assert.ok(!(d.INFO_DRAFT_KEY in r.data), 'parse drops the draft key')
  store.clear()
  assert.ok(b.applyBackup(r, 'replace').ok)
  assert.equal(store.has(d.INFO_DRAFT_KEY), false, 'no draft written by import')
  assert.equal(d.readInfoDraft(), null)
  assert.ok(store.get(st.STATE_KEY), 'legacy plan data imported')
})

test('successful import clears the local draft and never snapshots it; plan data round-trips; AI key untouched', () => {
  seed()
  const exported = JSON.stringify(b.buildBackup())
  const r = b.parseBackup(exported)
  assert.ok(!r.error, r.error)
  assert.ok(b.applyBackup(r, 'replace').ok)
  assert.equal(store.has(d.INFO_DRAFT_KEY), false, 'owner decision 2026-11-14: successful import clears the draft')
  assert.equal(d.readInfoDraft(), null)
  assert.ok(!store.get(PREV).includes('TEST-Nháp Bình'), 'undo snapshot holds no draft')
  const s = JSON.parse(store.get(st.STATE_KEY))
  assert.equal(s.name, 'TEST-Đã lưu'); assert.equal(s.guests[0].n, 'TEST-Khách')
  assert.equal(store.get('pc-ai'), AI)
})

test('merge import also clears the draft', () => {
  seed()
  assert.ok(b.applyBackup(b.parseBackup(JSON.stringify(b.buildBackup())), 'merge').ok)
  assert.equal(store.has(d.INFO_DRAFT_KEY), false)
})

test('failed import keeps the draft and the old plan data', () => {
  seed()
  const draftBefore = store.get(d.INFO_DRAFT_KEY), stateBefore = store.get(st.STATE_KEY)
  const r = b.parseBackup(JSON.stringify(b.buildBackup()))
  const orig = globalThis.localStorage.setItem
  globalThis.localStorage.setItem = (k, v) => { if (k === st.STATE_KEY) throw new Error('quota'); orig(k, v) }
  let res
  try { res = b.applyBackup(r, 'replace') } finally { globalThis.localStorage.setItem = orig }
  assert.equal(res.ok, false)
  assert.equal(store.get(d.INFO_DRAFT_KEY), draftBefore, 'draft kept when import fails')
  assert.equal(store.get(st.STATE_KEY), stateBefore, 'plan data kept when import fails')
})

test('undo import restores plan data and clears any draft typed after the import', async () => {
  seed()
  const r = b.parseBackup(JSON.stringify(b.buildBackup()))
  assert.ok(b.applyBackup(r, 'replace').ok)
  assert.ok(d.writeInfoDraft({ ...DRAFT, name: 'TEST-Nháp sau nhập' }))
  assert.ok((await b.undoImport()).ok)
  assert.equal(store.has(d.INFO_DRAFT_KEY), false, 'owner decision 2026-11-14: successful undo clears the draft')
  assert.equal(store.has(PREV), false, 'snapshot removed after successful undo (existing behaviour)')
  assert.equal(JSON.parse(store.get(st.STATE_KEY)).name, 'TEST-Đã lưu')
})

test('wipe: draft and undo snapshot removed; AI key kept (existing contract)', async () => {
  seed()
  assert.ok(b.applyBackup(b.parseBackup(JSON.stringify(b.buildBackup())), 'replace').ok) // creates the undo snapshot (and clears the draft)
  assert.ok(d.writeInfoDraft(DRAFT)) // a draft typed after the import
  assert.ok(store.has(PREV) && store.has(d.INFO_DRAFT_KEY))
  assert.ok((await b.wipeAllData()).ok)
  assert.equal(store.has(d.INFO_DRAFT_KEY), false, 'draft wiped')
  assert.equal(store.has(PREV), false, 'undo snapshot wiped')
  assert.equal(store.has(st.STATE_KEY), false, 'plan wiped')
  assert.equal(d.readInfoDraft(), null)
  assert.equal(store.get('pc-ai'), AI, 'AI key kept by wipe')
})
