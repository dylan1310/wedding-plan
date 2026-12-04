// Sao lưu / khôi phục dữ liệu localStorage. Khóa API AI (pc-ai) KHÔNG nằm trong bản sao lưu.
import { isNative, shareTextFile } from './platform/share.js'
import { CORRUPT_KEY, SCHEMA_VERSION, SNAPSHOT_KEY, STATE_KEY, flushStorage, migrateState, readRaw, removeRaw, removeWebViewCopy, writeRaw } from './storage.js'
import { INFO_DRAFT_KEY } from './draft.js'
export { STATE_KEY }
export const APP_ID = 'plan-cuoi'
export const BACKUP_VERSION = 1
export const DATA_KEYS = [STATE_KEY, 'pc-theme', 'pc-partner', 'pc-email', 'pc-phone', 'pc-blocked', 'pc-notif', 'pc-ref']
const PREV_KEY = 'pc-backup-prev'
const LAST_KEY = 'pc-last-export'
const PENDING_KEY = 'pc-import-pending' // đặt trước khi ghi, xoá sau khi xong: còn lại nghĩa là lần nhập bị gián đoạn
export const importInterrupted = () => get(PENDING_KEY) !== null
export const MAX_BYTES = 5 * 1024 * 1024

const get = readRaw

export function buildBackup() {
  const data = {}
  for (const k of DATA_KEYS) { const v = get(k); if (v !== null) data[k] = v }
  return { app: APP_ID, version: BACKUP_VERSION, schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data }
}

// Trả về Promise<{ ok, canceled?, error?, web? }>. Trên iOS chỉ ok khi Share sheet báo hoàn tất
// (vd. đã "Lưu vào Tệp"); huỷ hoặc lỗi KHÔNG được coi là đã sao lưu. `deps` chỉ dùng cho kiểm thử.
export async function downloadBackup(deps) {
  const b = buildBackup()
  const json = JSON.stringify(b, null, 2)
  const name = `plan-cuoi-backup-${b.exportedAt.slice(0, 10)}.json`
  if (isNative()) {
    // WKWebView không tải được blob: ghi tệp tạm rồi mở Share sheet.
    const r = await shareTextFile(name, json, deps)
    if (r.ok) writeRaw(LAST_KEY, b.exportedAt)
    return r
  }
  const blob = new Blob([json], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  writeRaw(LAST_KEY, b.exportedAt)
  return { ok: true, web: true } // trình duyệt tự quản lý tải xuống; ta chỉ biết tệp đã được tạo
}
export const lastExport = () => get(LAST_KEY)
export const hasPrevious = () => get(PREV_KEY) !== null

// Đếm nội dung để xem trước
export function summarize(stateObj) {
  const s = stateObj || {}
  const n = (x) => (Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0)
  return [
    ['Tên', s.name || '(trống)'], ['Ngày cưới', s.weddingDate || '(chưa đặt)'], ['Ngân sách', s.budget ? Number(s.budget).toLocaleString('vi-VN') + 'đ' : '(chưa đặt)'],
    ['Khách mời', n(s.guests)], ['Báo giá', n(s.quotes)], ['Nhật ký liên hệ', n(s.comms)], ['Việc đã tick', Object.values(s.done || {}).filter(Boolean).length], ['Việc tự thêm', n(s.extraTasks)],
    ['Yêu thích', n(s.favs)], ['Nhà cung cấp đã chọn', n(s.picks)], ['Khoản chi', n(s.spent)], ['Tin nhắn Hoa', n(s.chat)],
  ]
}

const parses = (v, pred) => { try { return pred(JSON.parse(v)) } catch { return false } }
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x)
const EXTRA_CHECKS = {
  'pc-notif': (v) => parses(v, (x) => isObj(x) && Object.values(x).every((y) => typeof y === 'boolean')),
  'pc-blocked': (v) => parses(v, (x) => Array.isArray(x) && x.every((y) => typeof y === 'string')),
  'pc-theme': (v) => v.length <= 40,
  'pc-email': (v) => v.length <= 320,
  'pc-phone': (v) => v.length <= 40,
  'pc-ref': (v) => v.length <= 40,
  'pc-partner': (v) => v.length <= 80,
}

// Kiểm tra nội dung tệp. Trả về { error } hoặc { backup, state, summary }
export function parseBackup(text, size = text?.length || 0) {
  if (size > MAX_BYTES) return { error: 'Tệp quá lớn (tối đa 5 MB).' }
  let b
  try { b = JSON.parse(text) } catch { return { error: 'Tệp không phải JSON hợp lệ.' } }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { error: 'Tệp không đúng định dạng sao lưu.' }
  if (b.app !== APP_ID) return { error: 'Đây không phải bản sao lưu của Plan Cưới.' }
  if (typeof b.version !== 'number') return { error: 'Bản sao lưu thiếu số phiên bản.' }
  if (b.version > BACKUP_VERSION) return { error: `Bản sao lưu phiên bản ${b.version} mới hơn phiên bản ứng dụng hỗ trợ (${BACKUP_VERSION}). Hãy cập nhật ứng dụng.` }
  if (b.version < 1) return { error: 'Phiên bản sao lưu không được hỗ trợ.' }
  if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return { error: 'Bản sao lưu thiếu phần dữ liệu.' }
  const data = {}
  for (const k of DATA_KEYS) if (k in b.data) { if (typeof b.data[k] !== 'string') return { error: `Trường "${k}" không hợp lệ.` }; data[k] = b.data[k] }
  // Các khoá phụ cũng được kiểm tra kiểu trước khi ghi, để tệp hỏng không làm trang nào bị trắng.
  for (const [k, check] of Object.entries(EXTRA_CHECKS)) if (k in data && !check(data[k])) return { error: `Trường "${k}" không hợp lệ.` }
  if (!data[STATE_KEY]) return { error: 'Bản sao lưu không có dữ liệu kế hoạch cưới.' }
  let state
  try { state = JSON.parse(data[STATE_KEY]) } catch { return { error: 'Dữ liệu kế hoạch bị hỏng.' } }
  if (!state || typeof state !== 'object' || Array.isArray(state)) return { error: 'Dữ liệu kế hoạch bị hỏng.' }
  for (const k of ['guests', 'extraTasks', 'favs', 'compare', 'chat', 'quotes', 'comms', 'votes', 'diary', 'posts']) if (k in state && !Array.isArray(state[k])) return { error: `Trường "${k}" phải là danh sách.` }
  for (const k of ['done', 'picks', 'spent']) if (k in state && (state[k] === null || typeof state[k] !== 'object' || Array.isArray(state[k]))) return { error: `Trường "${k}" không hợp lệ.` }
  // Các nhóm tuỳ chọn (không có trong initialState): thiếu hoặc null = không có dữ liệu; có thì phải đúng kiểu,
  // để bước gộp không phải đoán và các trang không bị trắng.
  for (const k of RECORD_LISTS) if (state[k] != null && (!Array.isArray(state[k]) || !state[k].every(isObj))) return { error: `Trường "${k}" phải là danh sách các mục.` }
  for (const k of VALUE_LISTS) if (state[k] != null && (!Array.isArray(state[k]) || !state[k].every((x) => typeof x === 'string' || typeof x === 'number'))) return { error: `Trường "${k}" phải là danh sách.` }
  for (const k of VALUE_MAPS) if (state[k] != null && !isObj(state[k])) return { error: `Trường "${k}" không hợp lệ.` }
  // Trang Lịch hẹn sắp xếp theo ngày (d): mục thiếu ngày sẽ làm trang lỗi.
  if (Array.isArray(state.schedule) && !state.schedule.every((x) => typeof x.d === 'string')) return { error: 'Lịch hẹn trong bản sao lưu thiếu ngày.' }
  if ('budget' in state && typeof state.budget !== 'number') return { error: 'Ngân sách phải là số.' }
  if (Number(state.schemaVersion) > SCHEMA_VERSION) return { error: `Dữ liệu trong bản sao lưu thuộc phiên bản ${state.schemaVersion}, mới hơn phiên bản ứng dụng hỗ trợ (${SCHEMA_VERSION}). Hãy cập nhật ứng dụng.` }
  state = migrateState(state).state // bản sao lưu cũ được nâng cấp lên lược đồ hiện tại (chỉ thêm trường)
  data[STATE_KEY] = JSON.stringify(state)
  return { backup: b, data, state, summary: summarize(state) }
}

const uniq = (a, b) => { const seen = new Set(a.map((x) => JSON.stringify(x))); return [...a, ...b.filter((x) => !seen.has(JSON.stringify(x)))] }
const arr = (x) => (Array.isArray(x) ? x : [])
const map = (x) => (isObj(x) ? x : {})
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// Danh sách các mục có id (lịch hẹn, thiệp, nhà cung cấp tự nhập): gộp theo id.
// - id chỉ có ở một bên: giữ.  - trùng id, cùng nội dung: giữ một bản.
// - trùng id, khác nội dung: giữ bản trên máy VÀ thêm bản trong tệp với id mới (không bên nào bị mất), ghi nhận xung đột.
// - mục không có id: bỏ trùng theo nội dung.
function mergeRecords(cur, inc, onConflict) {
  const out = [...cur]
  const byId = new Map(cur.filter((x) => x?.id != null).map((x) => [String(x.id), x]))
  // id đã dùng ở cả hai bên: id mới cấp cho bản xung đột không được trùng mục nào, kể cả mục trong tệp xử lý sau.
  const used = new Set([...byId.keys(), ...inc.filter((x) => x.id != null).map((x) => String(x.id))])
  const seen = new Set(cur.map((x) => JSON.stringify(x)))
  const freshId = (id) => {
    if (typeof id === 'number') { let n = Math.max(id, ...[...used].map(Number).filter(Number.isFinite)) + 1; while (used.has(String(n))) n++; return n }
    let i = 2; while (used.has(`${id}-${i}`)) i++; return `${id}-${i}`
  }
  for (const x of inc) {
    if (x.id == null) { const j = JSON.stringify(x); if (!seen.has(j)) { out.push(x); seen.add(j) }; continue }
    const mine = byId.get(String(x.id))
    if (!mine) { out.push(x); byId.set(String(x.id), x); used.add(String(x.id)); continue }
    if (same(mine, x)) continue
    // Lần nhập lặp lại: bản trong tệp đã được thêm trước đó với id mới thì không thêm nữa.
    if (out.some((y) => y !== mine && same({ ...y, id: x.id }, x))) continue
    const id = freshId(x.id); used.add(String(id))
    out.push({ ...x, id }); onConflict(x.id)
  }
  return out
}
// Bảng khoá → giá trị (trạng thái nhà cung cấp, sở thích): thêm khoá chưa có; trùng khoá khác giá trị thì giữ giá trị trên máy và ghi nhận.
function mergeMap(cur, inc, onConflict) {
  const out = { ...cur }
  for (const [k, v] of Object.entries(inc)) {
    if (!(k in out) || out[k] == null || out[k] === '') out[k] = v
    else if (!same(out[k], v)) onConflict(k)
  }
  return out
}

export const RECORD_LISTS = ['schedule', 'invites', 'myVendors', 'musicSongs']
export const VALUE_LISTS = ['bookmarks', 'tags']
export const VALUE_MAPS = ['vstatus', 'taste', 'musicPicks']
const GROUP_LABEL = { schedule: 'lịch hẹn', invites: 'thiệp cưới', myVendors: 'nhà cung cấp của tôi', vstatus: 'trạng thái nhà cung cấp', taste: 'sở thích', musicSongs: 'bài nhạc tự thêm', musicPicks: 'nhạc đã chọn' }

// Gộp, có báo cáo xung đột. Trả về { state, conflicts: [{ group, label, kept, keys }] }.
// kept = 'both' (đã giữ cả hai bản) | 'device' (giữ giá trị trên máy, giá trị trong tệp không được dùng).
export function mergeStateReport(cur, inc) {
  cur = map(cur); inc = map(inc)
  const out = { ...inc, ...cur }
  const conflicts = []
  const note = (group, kept) => { const c = { group, label: GROUP_LABEL[group], kept, keys: [] }; conflicts.push(c); return (k) => c.keys.push(k) }
  for (const k of ['guests', 'extraTasks', 'favs', 'compare', 'quotes', 'comms', 'votes', 'diary', 'posts', 'memory']) out[k] = uniq(cur[k] || [], inc[k] || [])
  for (const k of RECORD_LISTS) if (Array.isArray(cur[k]) || Array.isArray(inc[k])) out[k] = mergeRecords(arr(cur[k]), arr(inc[k]).filter(isObj), note(k, 'both'))
  for (const k of VALUE_LISTS) if (Array.isArray(cur[k]) || Array.isArray(inc[k])) out[k] = [...new Set([...arr(cur[k]), ...arr(inc[k])])]
  for (const k of VALUE_MAPS) if (isObj(cur[k]) || isObj(inc[k])) out[k] = mergeMap(map(cur[k]), map(inc[k]), note(k, 'device'))
  for (const k of ['done', 'picks', 'spent']) out[k] = { ...(inc[k] || {}), ...(cur[k] || {}) }
  for (const k of ['name', 'partnerName', 'weddingDate', 'region']) out[k] = cur[k] || inc[k] || ''
  out.budget = cur.budget || inc.budget || 0
  out.chat = cur.chat?.length ? cur.chat : inc.chat || []
  return { state: out, conflicts: conflicts.filter((c) => c.keys.length) }
}
// Gộp: giữ dữ liệu hiện có, thêm phần mới; trường đơn lẻ ưu tiên dữ liệu hiện có nếu đã có giá trị.
export const mergeState = (cur, inc) => mergeStateReport(cur, inc).state

// Câu báo cho người dùng về các mục trùng (rỗng nếu không có).
export function describeConflicts(conflicts = []) {
  return conflicts.map((c) => c.kept === 'both'
    ? `${c.keys.length} ${c.label} trùng mã nhưng khác nội dung: đã giữ cả bản trên máy và bản trong tệp.`
    : `${c.keys.length} ${c.label} khác nhau: đã giữ giá trị trên máy, bỏ qua giá trị trong tệp.`).join(' ')
}

// Áp dụng. Lưu bản chụp dữ liệu cũ để hoàn tác; nếu ghi lỗi giữa chừng thì khôi phục.
export function applyBackup(parsed, mode = 'replace') {
  const before = {}
  for (const k of DATA_KEYS) { const v = get(k); if (v !== null) before[k] = v }
  const next = { ...parsed.data }
  let conflicts = []
  if (mode === 'merge') {
    let cur = {}; try { cur = JSON.parse(before[STATE_KEY] || '{}') } catch { /* ignore */ }
    const m = mergeStateReport(cur, parsed.state)
    conflicts = m.conflicts
    next[STATE_KEY] = JSON.stringify(m.state)
    for (const k of DATA_KEYS) if (k !== STATE_KEY && before[k] !== undefined) next[k] = before[k]
  }
  try {
    if (!writeRaw(PREV_KEY, JSON.stringify({ at: new Date().toISOString(), data: before }))) throw new Error('không tạo được bản chụp hoàn tác')
    writeRaw(PENDING_KEY, new Date().toISOString())
    for (const k of DATA_KEYS) { if (k in next) { if (!writeRaw(k, next[k])) throw new Error('ghi thất bại') } else if (mode === 'replace') removeRaw(k) }
    removeRaw(PENDING_KEY)
    // Quyết định của chủ app (2026-11-14): nhập thành công thì bỏ bản nháp "Thông tin cưới" chưa lưu,
    // để form không khôi phục giá trị từ trước lần nhập. Nhập lỗi (nhánh catch) thì giữ nguyên nháp.
    removeRaw(INFO_DRAFT_KEY)
    return { ok: true, conflicts }
  } catch (e) {
    for (const k of DATA_KEYS) { if (k in before) writeRaw(k, before[k]); else removeRaw(k) }
    removeRaw(PENDING_KEY)
    return { ok: false, error: 'Không ghi được dữ liệu (bộ nhớ đầy?). Dữ liệu cũ đã được giữ nguyên. ' + (e?.message || '') }
  }
}

// Ghi lại dữ liệu từ bản chụp hoàn tác. KHÔNG xoá bản chụp: chỉ xoá sau khi dữ liệu đã ghi xong (undoImport),
// để nếu ghi lỗi thì vẫn hoàn tác lại được, kể cả sau khi khởi động lại.
export function restorePrevious() {
  let p; try { p = JSON.parse(get(PREV_KEY) || 'null') } catch { p = null }
  if (!p?.data || typeof p.data !== 'object') return { ok: false, error: 'Không có bản chụp để hoàn tác.' }
  let ok = true
  for (const k of DATA_KEYS) { if (!(k in p.data ? writeRaw(k, p.data[k]) : removeRaw(k))) ok = false }
  return ok ? { ok: true } : { ok: false, error: 'Không ghi được dữ liệu hoàn tác. Bản chụp vẫn được giữ, hãy thử lại.' }
}

// Hoàn tác lần nhập: ghi dữ liệu cũ, chờ ghi xong, rồi mới xoá bản chụp. Trả về Promise<{ ok, error? }>.
export async function undoImport() {
  const r = restorePrevious()
  if (!r.ok) return r
  if (!(await flushStorage())) return { ok: false, error: 'Bộ nhớ thiết bị báo lỗi khi hoàn tác. Bản chụp vẫn được giữ, hãy thử lại.' }
  removeRaw(PREV_KEY); removeRaw(PENDING_KEY)
  removeRaw(INFO_DRAFT_KEY) // hoàn tác thành công cũng bỏ nháp chưa lưu (cùng quyết định với applyBackup)
  if (!(await flushStorage())) return { ok: false, error: 'Đã khôi phục dữ liệu nhưng chưa xoá được bản chụp hoàn tác.' }
  return { ok: true }
}

// Mọi khoá có chứa (bản sao của) dữ liệu kế hoạch, kể cả bản chụp hoàn tác / nâng cấp / bản hỏng.
export const WIPE_KEYS = [...DATA_KEYS, PREV_KEY, PENDING_KEY, LAST_KEY, SNAPSHOT_KEY, CORRUPT_KEY, INFO_DRAFT_KEY]

// Xoá vĩnh viễn dữ liệu kế hoạch trên thiết bị (khoá AI không bị đụng tới; xoá khoá AI bằng clearAi()).
// Xoá cả bản chụp hoàn tác, nên "Hoàn tác" không thể khôi phục dữ liệu đã xoá, kể cả sau khi khởi động lại.
// Trên iOS cũng xoá bản sao cũ trong localStorage của WebView. Trả về Promise<{ ok }> sau khi đã ghi xong.
export async function wipeAllData() {
  let ok = true
  for (const k of WIPE_KEYS) { if (!removeRaw(k)) ok = false; removeWebViewCopy(k) }
  if (!(await flushStorage())) ok = false
  for (const k of WIPE_KEYS) if (readRaw(k) !== null) ok = false
  return { ok }
}
export const clearAppData = wipeAllData
