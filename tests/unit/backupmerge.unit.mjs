// Backup Merge P1 (2026-11-16): gộp không được âm thầm bỏ dữ liệu trong tệp hoặc ghi đè dữ liệu trên máy.
// Nhóm: lịch hẹn (schedule), thiệp (invites), trạng thái nhà cung cấp (vstatus), bài đã lưu (bookmarks),
// thẻ (tags), sở thích (taste), nhà cung cấp tự nhập (myVendors).
// Mọi kiểm tra đọc lại dữ liệu đã GHI vào bộ nhớ, không chỉ trạng thái trả về.
// Chạy: node --test tests/unit/backupmerge.unit.mjs
import test from 'node:test'
import assert from 'node:assert/strict'

const store = new Map()
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => void store.set(k, String(v)), removeItem: (k) => void store.delete(k), key: (i) => [...store.keys()][i], get length() { return store.size } }
const b = await import('../../src/backup.js')
const KEY = 'plancuoi-state-v1'

const file = (state, extra = {}, version = 1) => JSON.stringify({ app: 'plan-cuoi', version, data: { [KEY]: JSON.stringify(state), ...extra } })
const device = (state, extra = {}) => { store.clear(); store.set(KEY, JSON.stringify({ schemaVersion: 2, ...state })); for (const [k, v] of Object.entries(extra)) store.set(k, v) }
const saved = () => JSON.parse(store.get(KEY))
const parse = (text) => { const r = b.parseBackup(text); assert.ok(!r.error, r.error); return r }
const merge = (state, extra) => { const r = b.applyBackup(parse(file({ schemaVersion: 2, ...state }, extra)), 'merge'); assert.ok(r.ok, r.error); return r }

// Dữ liệu mẫu (giá trị TEST-, không có tên người thật).
const S1 = { id: 1700000000001, t: 'TEST-Thử váy', d: '2027-01-10T09:00' }
const S2 = { id: 1700000000002, t: 'TEST-Chụp ảnh', d: '2027-02-01T08:00' }
const I1 = { id: 1700000000101, theme: 'TEST-Hoa', groom: 'TEST-A', bride: 'TEST-B', date: '2027-03-01', place: 'TEST-Nhà hàng', msg: 'TEST-Lời mời' }
const I2 = { id: 1700000000102, theme: 'TEST-Lá', groom: '', bride: '', date: '', place: '', msg: '' }
const V1 = { id: 'mv-1', name: 'TEST-NCC 1', type: 'venue', contact: '', price: '', note: '', status: 'Đang hỏi' }
const V2 = { id: 'mv-2', name: 'TEST-NCC 2', type: 'studio', contact: '', price: '', note: '', status: 'Đã đặt lịch' }

// 1. Đích rỗng (máy không có nhóm nào) → nhận toàn bộ dữ liệu trong tệp.
test('1 empty destination: every incoming group is stored', () => {
  device({ name: 'TEST-Máy' })
  const inc = { schedule: [S1], invites: [I1], myVendors: [V1], vstatus: { 1: 'Đã đặt lịch' }, bookmarks: [3], tags: ['TEST-Tối giản'], taste: { q1: 'TEST-Ngoài trời' } }
  const r = merge(inc)
  assert.deepEqual(r.conflicts, [])
  const s = saved()
  for (const [k, v] of Object.entries(inc)) assert.deepEqual(s[k], v, k)
  assert.equal(s.name, 'TEST-Máy')
})

// 2 + 3 + 5. Máy có dữ liệu, tệp có dữ liệu khác id → giữ dữ liệu máy, thêm dữ liệu tệp (bug cũ: tệp bị bỏ).
test('2/3/5 populated destination + populated backup with different ids: union of both', () => {
  device({ schedule: [S1], invites: [I1], myVendors: [V1], vstatus: { 1: 'Đã đặt lịch' }, bookmarks: [3], tags: ['TEST-Tối giản'], taste: { q1: 'TEST-Ngoài trời' } })
  const r = merge({ schedule: [S2], invites: [I2], myVendors: [V2], vstatus: { 2: 'Đang báo giá' }, bookmarks: [4, 3], tags: ['TEST-Cổ điển'], taste: { q2: 'TEST-Pastel' } })
  assert.deepEqual(r.conflicts, [])
  const s = saved()
  assert.deepEqual(s.schedule, [S1, S2])
  assert.deepEqual(s.invites, [I1, I2])
  assert.deepEqual(s.myVendors, [V1, V2])
  assert.deepEqual(s.vstatus, { 1: 'Đã đặt lịch', 2: 'Đang báo giá' })
  assert.deepEqual(s.bookmarks, [3, 4])
  assert.deepEqual(s.tags, ['TEST-Tối giản', 'TEST-Cổ điển'])
  assert.deepEqual(s.taste, { q1: 'TEST-Ngoài trời', q2: 'TEST-Pastel' })
})

// 4. Trùng id.
test('4a same id, identical content: kept once, no conflict', () => {
  device({ schedule: [S1], invites: [I1], myVendors: [V1], vstatus: { 1: 'Đã đặt lịch' }, taste: { q1: 'x' } })
  const r = merge({ schedule: [S1], invites: [I1], myVendors: [V1], vstatus: { 1: 'Đã đặt lịch' }, taste: { q1: 'x' } })
  assert.deepEqual(r.conflicts, [])
  const s = saved()
  assert.deepEqual([s.schedule, s.invites, s.myVendors], [[S1], [I1], [V1]])
})
test('4b same id, different content in record lists: both kept, incoming gets a fresh unique id, conflict reported', () => {
  const S1b = { ...S1, t: 'TEST-Thử váy (đổi giờ)', d: '2027-01-10T10:00' }
  const I1b = { ...I1, place: 'TEST-Nơi khác' }
  const V1b = { ...V1, status: 'Đã đặt lịch' }
  device({ schedule: [S1, S2], invites: [I1], myVendors: [V1] })
  const r = merge({ schedule: [S1b], invites: [I1b], myVendors: [V1b] })
  const s = saved()
  assert.deepEqual(s.schedule.slice(0, 2), [S1, S2])
  assert.deepEqual({ ...s.schedule[2], id: S1.id }, S1b)
  assert.equal(new Set(s.schedule.map((x) => x.id)).size, 3, 'ids stay unique')
  assert.equal(typeof s.schedule[2].id, 'number', 'numeric id type preserved')
  assert.deepEqual(s.invites[0], I1); assert.deepEqual({ ...s.invites[1], id: I1.id }, I1b); assert.notEqual(s.invites[1].id, I1.id)
  assert.deepEqual(s.myVendors, [V1, { ...V1b, id: 'mv-1-2' }])
  assert.deepEqual(r.conflicts.map((c) => [c.group, c.kept, c.keys.length]), [['schedule', 'both', 1], ['invites', 'both', 1], ['myVendors', 'both', 1]])
  assert.match(b.describeConflicts(r.conflicts), /lịch hẹn.*giữ cả/)
})
test('4d fresh id for a conflicting copy never collides with a later incoming id', () => {
  device({ schedule: [{ id: 1, t: 'TEST-Máy', d: '2027-01-01' }] })
  merge({ schedule: [{ id: 1, t: 'TEST-Tệp', d: '2027-01-02' }, { id: 2, t: 'TEST-Mới', d: '2027-01-03' }, { id: 3, t: 'TEST-Mới 2', d: '2027-01-04' }] })
  const s = saved()
  assert.deepEqual(s.schedule.map((x) => x.t), ['TEST-Máy', 'TEST-Tệp', 'TEST-Mới', 'TEST-Mới 2'])
  assert.equal(new Set(s.schedule.map((x) => x.id)).size, 4)
  assert.deepEqual(s.schedule.filter((x) => x.t.startsWith('TEST-Mới')).map((x) => x.id), [2, 3], 'incoming ids without conflict are kept')
  device({ myVendors: [{ id: 'mv-1', name: 'a' }] })
  merge({ myVendors: [{ id: 'mv-1', name: 'b' }, { id: 'mv-1-2', name: 'c' }] })
  assert.equal(new Set(saved().myVendors.map((x) => x.id)).size, 3)
})
test('4c same key, different value in maps: device value kept, conflict reported (not silent)', () => {
  device({ vstatus: { 1: 'Đã đặt lịch' }, taste: { q1: 'TEST-Máy' } })
  const r = merge({ vstatus: { 1: 'Chưa chọn', 5: 'Đang báo giá' }, taste: { q1: 'TEST-Tệp', q2: 'TEST-Mới' } })
  const s = saved()
  assert.deepEqual(s.vstatus, { 1: 'Đã đặt lịch', 5: 'Đang báo giá' })
  assert.deepEqual(s.taste, { q1: 'TEST-Máy', q2: 'TEST-Mới' })
  assert.deepEqual(r.conflicts.map((c) => [c.group, c.kept, c.keys]), [['vstatus', 'device', ['1']], ['taste', 'device', ['q1']]])
  assert.match(b.describeConflicts(r.conflicts), /giữ giá trị trên máy/)
})

// 6. Mảng rỗng / 8. null trong tệp → không thêm gì, không xoá gì trên máy.
test('6/8 empty arrays and null in the backup add nothing and remove nothing', () => {
  const dev = { schedule: [S1], invites: [I1], myVendors: [V1], vstatus: { 1: 'Đã đặt lịch' }, bookmarks: [3], tags: ['TEST-x'], taste: { q1: 'y' } }
  for (const empty of [{ schedule: [], invites: [], myVendors: [], vstatus: {}, bookmarks: [], tags: [], taste: {} },
    { schedule: null, invites: null, myVendors: null, vstatus: null, bookmarks: null, tags: null, taste: null }]) {
    device(dev)
    const r = merge(empty)
    assert.deepEqual(r.conflicts, [])
    const s = saved()
    for (const [k, v] of Object.entries(dev)) assert.deepEqual(s[k], v, k)
  }
})
test('8 null on the device and populated backup: backup data is stored', () => {
  device({ schedule: null, vstatus: null, tags: null })
  merge({ schedule: [S1], vstatus: { 1: 'Đã đặt lịch' }, tags: ['TEST-x'] })
  const s = saved()
  assert.deepEqual([s.schedule, s.vstatus, s.tags], [[S1], { 1: 'Đã đặt lịch' }, ['TEST-x']])
})

// 7. Thiếu trường tuỳ chọn: mục thiếu trường vẫn được nhận nguyên vẹn; tệp không có nhóm nào thì máy giữ nguyên.
test('7 missing optional fields are kept as-is; missing groups leave the device untouched', () => {
  device({ schedule: [S1], taste: { q1: 'y' } })
  merge({ invites: [{ id: 9, theme: 'TEST-Tối' }], myVendors: [{ id: 'mv-9', name: 'TEST-Chỉ có tên' }] })
  const s = saved()
  assert.deepEqual(s.schedule, [S1]); assert.deepEqual(s.taste, { q1: 'y' })
  assert.deepEqual(s.invites, [{ id: 9, theme: 'TEST-Tối' }])
  assert.deepEqual(s.myVendors, [{ id: 'mv-9', name: 'TEST-Chỉ có tên' }])
})
test('7 wrong types are rejected before anything is written', () => {
  for (const [k, bad] of [['schedule', { id: 1 }], ['schedule', [1, 2]], ['schedule', [{ id: 1, t: 'TEST' }]], ['invites', 'x'], ['invites', [null]], ['bookmarks', [{}]], ['tags', 'x'], ['vstatus', []], ['taste', 'x'], ['myVendors', ['x']]]) {
    device({ name: 'TEST-Giữ' }); const before = store.get(KEY)
    const r = b.parseBackup(file({ schemaVersion: 2, [k]: bad }))
    assert.ok(r.error, `${k}=${JSON.stringify(bad)} must be rejected`)
    assert.equal(store.get(KEY), before)
  }
})

// 9. Nhập lặp lại cùng một tệp: không nhân bản, kể cả mục từng xung đột.
test('9 repeated import of the same file is idempotent, including conflicting items', () => {
  const S1b = { ...S1, t: 'TEST-Khác' }
  device({ schedule: [S1], invites: [I1], myVendors: [V1], vstatus: { 1: 'a' }, bookmarks: [3], tags: ['t'], taste: { q1: 'y' } })
  const inc = { schedule: [S1b, S2], invites: [I2], myVendors: [{ ...V1, name: 'TEST-Khác' }, V2], vstatus: { 1: 'b', 2: 'c' }, bookmarks: [3, 4], tags: ['t', 'u'], taste: { q1: 'z', q2: 'w' } }
  merge(inc); const once = store.get(KEY)
  merge(inc); merge(inc)
  assert.equal(store.get(KEY), once)
  const s = saved()
  assert.equal(s.schedule.length, 3); assert.equal(s.myVendors.length, 3); assert.equal(s.invites.length, 2)
})

// 10. Bản sao lưu cũ (version 1, không có schemaVersion): vẫn gộp được, không mất nhóm nào.
test('10 legacy v1 backup without schemaVersion merges all groups', () => {
  device({ schedule: [S1] })
  const r = b.applyBackup(parse(file({ name: 'TEST-Cũ', guests: [{ n: 'TEST-Khách' }], schedule: [S2], invites: [I1], vstatus: { 3: 'x' }, bookmarks: [1], tags: ['t'], taste: { q: 'a' } })), 'merge')
  assert.ok(r.ok)
  const s = saved()
  assert.equal(s.schemaVersion, 2)
  assert.deepEqual(s.schedule, [S1, S2]); assert.deepEqual(s.invites, [I1]); assert.deepEqual(s.vstatus, { 3: 'x' })
  assert.deepEqual(s.bookmarks, [1]); assert.deepEqual(s.tags, ['t']); assert.deepEqual(s.taste, { q: 'a' })
  assert.equal(s.guests.length, 1)
})

// 11. Thay thế: không gộp, tệp thay toàn bộ; khoá phụ không có trong tệp bị gỡ; hoàn tác trả lại đúng dữ liệu cũ.
test('11 replace mode overwrites every group and stays reversible', () => {
  device({ schedule: [S1], invites: [I1], myVendors: [V1], vstatus: { 1: 'a' }, bookmarks: [3], tags: ['t'], taste: { q1: 'y' } }, { 'pc-theme': 'dark' })
  const before = store.get(KEY)
  const inc = { schemaVersion: 2, schedule: [S2], invites: [], vstatus: { 2: 'b' } }
  const r = b.applyBackup(parse(file(inc)), 'replace')
  assert.ok(r.ok); assert.deepEqual(r.conflicts, [])
  const s = saved()
  assert.deepEqual(s.schedule, [S2]); assert.deepEqual(s.invites, []); assert.deepEqual(s.vstatus, { 2: 'b' })
  for (const k of ['myVendors', 'bookmarks', 'tags', 'taste']) assert.ok(!(k in s), `${k} must not survive replace`)
  assert.equal(store.get('pc-theme'), undefined)
  assert.ok(b.restorePrevious().ok)
  assert.equal(store.get(KEY), before); assert.equal(store.get('pc-theme'), 'dark')
})
test('merge keeps the device side keys (theme) instead of the backup ones', () => {
  device({}, { 'pc-theme': 'dark' })
  merge({ tags: ['t'] }, { 'pc-theme': 'light' })
  assert.equal(store.get('pc-theme'), 'dark')
})

// 12. Ghi thất bại: không có ghi dở, dữ liệu cũ nguyên vẹn, không báo thành công.
test('12 persistence failure during merge leaves device data unchanged and reports failure', () => {
  device({ schedule: [S1], vstatus: { 1: 'a' } }, { 'pc-theme': 'dark' })
  const before = new Map(store)
  const orig = globalThis.localStorage.setItem
  globalThis.localStorage.setItem = (k, v) => { if (k === KEY) throw new Error('quota'); orig(k, v) }
  try {
    const r = b.applyBackup(parse(file({ schemaVersion: 2, schedule: [S2], vstatus: { 2: 'b' } })), 'merge')
    assert.equal(r.ok, false); assert.ok(r.error)
  } finally { globalThis.localStorage.setItem = orig }
  assert.equal(store.get(KEY), before.get(KEY))
  assert.equal(store.get('pc-theme'), 'dark')
  assert.ok(!b.importInterrupted())
})
test('12 failure to write the undo snapshot aborts before touching plan data', () => {
  device({ schedule: [S1] }); const before = store.get(KEY)
  const orig = globalThis.localStorage.setItem
  globalThis.localStorage.setItem = (k, v) => { if (k === 'pc-backup-prev') throw new Error('quota'); orig(k, v) }
  try { assert.equal(b.applyBackup(parse(file({ schemaVersion: 2, schedule: [S2] })), 'merge').ok, false) } finally { globalThis.localStorage.setItem = orig }
  assert.equal(store.get(KEY), before)
})
test('merge is reversible with undo', () => {
  device({ schedule: [S1], taste: { q1: 'y' } }); const before = store.get(KEY)
  merge({ schedule: [S2], taste: { q2: 'z' } })
  assert.notEqual(store.get(KEY), before)
  assert.ok(b.restorePrevious().ok)
  assert.equal(store.get(KEY), before)
})

// AI key: không xuất, không nhập, không bị gộp.
test('no AI key leaks through merge, import or export', () => {
  device({ schedule: [S1] }, { 'pc-ai': '{"keys":{"gemini":"TESTKEY-not-real-merge"}}' })
  const r = b.parseBackup(file({ schemaVersion: 2, schedule: [S2] }, { 'pc-ai': '{"keys":{"gemini":"TESTKEY-not-real-incoming"}}' }))
  assert.ok(!r.error); assert.ok(!('pc-ai' in r.data))
  assert.ok(b.applyBackup(r, 'merge').ok)
  assert.equal(store.get('pc-ai'), '{"keys":{"gemini":"TESTKEY-not-real-merge"}}')
  const out = JSON.stringify(b.buildBackup())
  assert.ok(!out.includes('TESTKEY'))
  assert.ok(out.includes('TEST-Chụp ảnh'))
})

// Bản xem trước dùng mergeState (không ghi gì): kết quả bằng đúng dữ liệu sẽ được ghi.
test('preview mergeState equals the stored merge result and writes nothing', () => {
  const cur = { schemaVersion: 2, schedule: [S1], tags: ['t'] }
  device(cur); const before = store.get(KEY)
  const p = parse(file({ schemaVersion: 2, schedule: [S2], tags: ['u'] }))
  const preview = b.mergeState(JSON.parse(before), p.state)
  assert.equal(store.get(KEY), before)
  b.applyBackup(p, 'merge')
  assert.deepEqual(saved(), preview)
})
