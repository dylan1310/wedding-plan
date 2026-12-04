// Chạy: node --test tests/unit/backup.unit.mjs  (dùng chung fixture với iOS/web)
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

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

// Nhà cung cấp tự nhập (myVendors): đi qua sao lưu, gộp theo id, kiểu sai bị từ chối.
const withVendors = (list) => JSON.stringify({ app: 'plan-cuoi', version: 1, data: { 'plancuoi-state-v1': JSON.stringify({ schemaVersion: 2, name: 'TEST-A', myVendors: list }) } })
test('myVendors round-trips through export and import', () => {
  store.clear()
  const mv = [{ id: 'mv-1', name: 'TEST-Nhà hàng thật', type: 'venue', contact: 'TEST-0900', price: 'TEST-giá đã báo', note: '', status: 'Đang hỏi' }]
  assert.ok(b.applyBackup(b.parseBackup(withVendors(mv)), 'replace').ok)
  const r = b.parseBackup(JSON.stringify(b.buildBackup()))
  assert.ok(!r.error, r.error)
  assert.deepEqual(r.state.myVendors, mv)
})
// Đổi ngữ nghĩa có chủ đích (Backup Merge P1, 2026-11-16): trùng id khác nội dung trước đây bỏ bản trong tệp
// (mất dữ liệu âm thầm); nay giữ cả hai, bản trong tệp nhận id mới. Xem docs/QUALITY_AND_DATA_INTEGRITY_REPORT.md.
test('merge keeps both vendor lists; a same-id vendor with different content is kept as a second copy', () => {
  const cur = { myVendors: [{ id: 'mv-1', name: 'TEST-Trên máy' }] }
  const inc = { myVendors: [{ id: 'mv-1', name: 'TEST-Trong tệp' }, { id: 'mv-2', name: 'TEST-Mới' }] }
  const m = b.mergeState(cur, inc).myVendors
  assert.deepEqual(m.map((x) => x.name), ['TEST-Trên máy', 'TEST-Trong tệp', 'TEST-Mới'])
  assert.deepEqual(m.map((x) => x.id), ['mv-1', 'mv-1-2', 'mv-2'])
  assert.deepEqual(b.mergeState({}, inc).myVendors.map((x) => x.id), ['mv-1', 'mv-2'])
})
test('non-array myVendors is rejected', () => assert.match(b.parseBackup(withVendors({ id: 'x' })).error, /myVendors/))

// Danh sách tham khảo: không có điểm đánh giá, số lượt đánh giá hay giá bịa đặt; có ghi chú nguồn.
test('reference vendors carry no fabricated rating, review count or price', async () => {
  const { VENDORS, VENDOR_NOTE } = await import('../../src/data.js')
  const { PREWEDDING_STUDIOS } = await import('../../src/studios.js')
  const base = VENDORS.filter((v) => v.source !== 'prewedding')
  assert.ok(base.length >= 40, 'content vendors ' + base.length)
  assert.equal(VENDORS.length, base.length + PREWEDDING_STUDIOS.length)
  for (const v of VENDORS) for (const k of ['rating', 'reviews']) assert.ok(!(k in v), `vendor ${v.id} has ${k}`)
  for (const v of VENDORS) if ('price' in v) assert.equal(typeof v.price, 'string', `vendor ${v.id} price must be sourced text`)
  assert.equal(new Set(VENDORS.map((v) => v.id)).size, VENDORS.length, 'vendor ids are unique')
  for (const v of base) {
    assert.ok(v.src.length > 0, v.name + ' has sources')
    for (const s of v.src) assert.match(s.url, /^https:\/\//, v.name)
    if (v.priceText) assert.equal(typeof v.priceText, 'string')
  }
  assert.match(VENDOR_NOTE, /link nguồn/)
})

// Studio pre-wedding từ cẩm nang Canva: id cố định 101+, là studio ở TP.HCM, có link fanpage https, tên không trùng.
test('pre-wedding studios: stable ids, HCM studios with an https fanpage, unique names', async () => {
  const { PREWEDDING_STUDIOS, PREWEDDING_GUIDE } = await import('../../src/studios.js')
  assert.equal(PREWEDDING_STUDIOS.length, 25)
  PREWEDDING_STUDIOS.forEach((v, i) => {
    assert.equal(v.id, 101 + i); assert.equal(v.type, 'studio'); assert.equal(v.area, 'TP.HCM')
    assert.match(v.link, /^https:\/\/www\.(facebook|instagram)\.com\//, v.name)
  })
  assert.equal(new Set(PREWEDDING_STUDIOS.map((v) => v.name.toLowerCase())).size, 25)
  assert.match(PREWEDDING_GUIDE.url, /^https:\/\/www\.canva\.com\/design\//)
})

// Gói chụp: mọi studio có gói, giá dương (VND), loại hợp lệ, priceFrom = giá thấp nhất, giá gốc (nếu có) cao hơn.
test('pre-wedding packages: valid kind, positive VND price, priceFrom is the minimum', async () => {
  const { PREWEDDING_STUDIOS, PKG_KINDS, STUDIO_QUESTIONS } = await import('../../src/studios.js')
  let n = 0
  for (const v of PREWEDDING_STUDIOS) {
    assert.ok(v.pkgs.length > 0, v.name)
    assert.ok(Number.isInteger(v.page) && v.page > 0, v.name + ' page')
    for (const k of v.pkgs) {
      n++
      assert.ok(k.kind in PKG_KINDS, `${v.name} ${k.name} kind ${k.kind}`)
      assert.ok(Number.isInteger(k.price) && k.price >= 1e6 && k.price < 1e8, `${v.name} ${k.name} price ${k.price}`)
      if (k.was !== undefined) assert.ok(k.was > k.price, `${v.name} ${k.name} was`)
      assert.ok(k.name.trim().length > 0)
    }
    assert.equal(v.priceFrom, Math.min(...v.pkgs.map((k) => k.price)), v.name)
    assert.ok(v.photos.length > 0, v.name + ' photos')
    for (const p of v.photos) assert.ok(existsSync(new URL('../../public' + p, import.meta.url)), p)
    for (const p of v.sheets) assert.ok(existsSync(new URL("../../public" + p, import.meta.url)), p)
  }
  assert.equal(n, 94)
  assert.ok(STUDIO_QUESTIONS.length >= 5)
})

// Ảnh minh họa Unsplash cho 18 nhà cung cấp tham khảo: đủ, file có thật, có tác giả.
// Mỗi nhà cung cấp có ít nhất 5 ảnh thật, tệp có trong public/.
test('content vendors have at least 5 existing photos', async () => {
  const { VENDORS } = await import('../../src/data.js')
  const base = VENDORS.filter((v) => v.source !== 'prewedding')
  for (const v of base) {
    assert.ok(v.photos.length >= 5, v.name + ' photos ' + v.photos.length)
    for (const p of v.photos) assert.ok(existsSync(new URL('../../public' + p, import.meta.url)), p)
  }
})
