// Lớp lưu trữ duy nhất của ứng dụng. UI không gọi localStorage trực tiếp.
// - Mọi truy cập đều an toàn (không ném lỗi khi bị chặn / đầy bộ nhớ / dữ liệu hỏng).
// - Dữ liệu kế hoạch có schemaVersion; nâng cấp phiên bản KHÔNG xoá trường nào và luôn giữ bản chụp trước khi nâng cấp.
// Sau này có backend: thay phần đọc/ghi ở đây (repository), UI và logic nghiệp vụ không đổi.

export const SCHEMA_VERSION = 2
export const STATE_KEY = 'plancuoi-state-v1' // giữ tên khoá cũ để không mất dữ liệu; phiên bản nằm trong nội dung (schemaVersion)
export const SNAPSHOT_KEY = 'pc-migrate-prev' // bản gốc trước lần nâng cấp gần nhất
export const CORRUPT_KEY = 'pc-corrupt-last' // bản gốc nếu dữ liệu bị hỏng, để khôi phục thủ công

// --- Backend lưu trữ thô (platform seam) ---
// Web: localStorage. iOS (Capacitor): bộ nhớ native (UserDefaults qua @capacitor/preferences) vì dữ liệu WKWebView
// có thể bị iOS dọn. API đồng bộ giữ nguyên nhờ bản sao trong RAM (`cache`), nạp một lần ở initStorage() trước khi render.
let cache = null // Map khi chạy native; null khi chạy trên web
let prefs = null
let nativeWriteFailed = false
let secure = null // Keychain (iOS) qua capacitor-secure-storage-plugin; null trên web
const secrets = new Map() // bản sao trong RAM của các bí mật (khoá API)
export const nativeWriteFailedFlag = () => nativeWriteFailed

export async function initStorage() {
  let native = false
  try { const { Capacitor } = await import('@capacitor/core'); native = Capacitor.isNativePlatform() } catch { native = false }
  if (!native) return { native: false }
  try {
    prefs = (await import('@capacitor/preferences')).Preferences
    const { keys } = await prefs.keys()
    const m = new Map()
    for (const k of keys) { const { value } = await prefs.get({ key: k }); if (value !== null) m.set(k, value) }
    // Lần chạy đầu: chép (không xoá) dữ liệu cũ từ localStorage của WebView sang kho native.
    if (m.size === 0) {
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && (k.startsWith('pc') || k === STATE_KEY)) { const v = localStorage.getItem(k); if (v !== null) { m.set(k, v); await prefs.set({ key: k, value: v }) } } } } catch { /* ignore */ }
    }
    cache = m
    try { // Keychain cho bí mật. Lỗi ở đây không được làm hỏng dữ liệu thường.
      secure = (await import('capacitor-secure-storage-plugin')).SecureStoragePlugin
      const { value } = await secure.keys()
      for (const k of value) { try { secrets.set(k, (await secure.get({ key: k })).value) } catch { /* bỏ qua khoá hỏng */ } }
    } catch { secure = null } // vd. bản build không ký (không có quyền Keychain): lùi về kho thường
    return { native: true, keys: m.size, keychain: !!secure }
  } catch {
    cache = null // không khởi tạo được kho native: lùi về localStorage, UI báo lỗi lưu qua saveFailed nếu ghi hỏng
    return { native: false, error: true }
  }
}

const pending = new Set()
const persist = (p) => { const q = p.catch(() => { nativeWriteFailed = true }).finally(() => pending.delete(q)); pending.add(q); return q }
// Chờ mọi lần ghi native đang dở (dùng trước khi tải lại trang, vd. sau khi xoá dữ liệu).
export const flushStorage = () => Promise.all([...pending])

export const readRaw = (k) => { if (cache) return cache.has(k) ? cache.get(k) : null; try { return localStorage.getItem(k) } catch { return null } }
export const writeRaw = (k, v) => {
  if (cache) { cache.set(k, v); persist(prefs.set({ key: k, value: v })); return !nativeWriteFailed }
  try { localStorage.setItem(k, v); return true } catch { return false }
}
export const removeRaw = (k) => {
  if (cache) { cache.delete(k); persist(prefs.remove({ key: k })); return true }
  try { localStorage.removeItem(k); return true } catch { return false }
}
// Bí mật (khoá API): web -> localStorage như cũ; iOS -> Keychain (đồng bộ nhờ bản sao RAM).
export const secretsAvailable = () => !!secure
export const readSecret = (k) => (secure ? (secrets.has(k) ? secrets.get(k) : null) : readRaw(k))
export const writeSecret = (k, v) => {
  if (!secure) return writeRaw(k, v)
  secrets.set(k, v); secure.set({ key: k, value: v }).catch(() => { nativeWriteFailed = true }); return true
}
export const removeSecret = (k) => { if (!secure) return removeRaw(k); secrets.delete(k); persist(secure.remove({ key: k }).catch(() => {})); return true }
export const readJSON = (k, fallback) => { try { const v = readRaw(k); return v === null ? fallback : JSON.parse(v) } catch { return fallback } }
export const writeJSON = (k, v) => writeRaw(k, JSON.stringify(v))
export const storageAvailable = () => { if (cache) return true; try { const t = '__pc_test'; localStorage.setItem(t, '1'); localStorage.removeItem(t); return true } catch { return false } }

// sessionStorage (cờ tạm theo phiên, vd. popup sự kiện) – cũng an toàn khi bị chặn
export const readSession = (k) => { try { return sessionStorage.getItem(k) } catch { return null } }
export const writeSession = (k, v) => { try { sessionStorage.setItem(k, v); return true } catch { return false } }

export const initialState = () => ({
  schemaVersion: SCHEMA_VERSION,
  name: '', partnerName: '', weddingDate: '', region: 'TP.HCM', budget: 0,
  done: {}, extraTasks: [], picks: {}, favs: [], compare: [],
  guests: [], spent: {}, streak: 0, lastCheckin: '', points: 0, chat: [], memory: [],
  quotes: [], comms: [], votes: [], diary: [], posts: [],
})

const LISTS = ['extraTasks', 'favs', 'compare', 'guests', 'chat', 'memory', 'quotes', 'comms', 'votes', 'diary', 'posts']
const MAPS = ['done', 'picks', 'spent']

// Mỗi bước nâng cấp chỉ THÊM trường; không xoá, không đổi tên.
const MIGRATIONS = {
  // v1 -> v2: thêm danh sách cho báo giá, nhật ký liên hệ, tên bạn đời. Khách mời giữ nguyên (ok), trạng thái chi tiết là trường tuỳ chọn.
  1: (s) => ({ ...s, partnerName: s.partnerName || '', quotes: s.quotes || [], comms: s.comms || [], votes: s.votes || [], diary: s.diary || [], posts: s.posts || [], memory: s.memory || [] }),
}

export function migrateState(raw) {
  let s = raw && typeof raw === 'object' && !Array.isArray(raw) ? { ...raw } : {}
  let v = Number(s.schemaVersion) || 1
  const from = v
  if (v > SCHEMA_VERSION) return { state: s, from, to: v, tooNew: true }
  while (v < SCHEMA_VERSION) { s = MIGRATIONS[v](s); v += 1 }
  const out = { ...initialState(), ...s, schemaVersion: SCHEMA_VERSION }
  // Chuẩn hoá kiểu: nếu một trường có kiểu sai, dùng mặc định (bản gốc vẫn còn trong snapshot)
  const base = initialState()
  for (const k of LISTS) if (!Array.isArray(out[k])) out[k] = base[k]
  for (const k of MAPS) if (!out[k] || typeof out[k] !== 'object' || Array.isArray(out[k])) out[k] = base[k]
  out.extraTasks = out.extraTasks.filter((x) => x && typeof x === 'object')
  // Khách thiếu tên vẫn được giữ (không mất dữ liệu thầm lặng); chỉ bỏ phần tử không phải đối tượng.
  out.guests = out.guests.filter((x) => x && typeof x === 'object' && !Array.isArray(x)).map((x) => (typeof x.n === 'string' ? x : { ...x, n: x.n == null ? '(không tên)' : String(x.n) }))
  if (typeof out.budget !== 'number' || !isFinite(out.budget)) out.budget = Number(out.budget) || 0
  return { state: out, from, to: SCHEMA_VERSION, tooNew: false }
}

// Trả về { state, status, note }. status: ok | migrated | recovered | unavailable | too-new
export function loadState() {
  if (!storageAvailable()) return { state: initialState(), status: 'unavailable', note: 'Trình duyệt chặn lưu trữ. Dữ liệu chỉ tồn tại trong tab này.' }
  const text = readRaw(STATE_KEY)
  if (text === null) return { state: initialState(), status: 'ok' }
  let parsed
  try { parsed = JSON.parse(text) } catch { parsed = undefined }
  if (parsed === undefined || !parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    writeRaw(CORRUPT_KEY, text)
    return { state: initialState(), status: 'recovered', note: 'Dữ liệu cũ bị hỏng nên không đọc được. Bản gốc được giữ lại trong trình duyệt để khôi phục thủ công.' }
  }
  const m = migrateState(parsed)
  if (m.tooNew) return { state: m.state, status: 'too-new', note: `Dữ liệu thuộc phiên bản mới hơn (${m.from}) so với ứng dụng này (${SCHEMA_VERSION}). Ứng dụng sẽ không ghi đè dữ liệu.` }
  if (m.from < SCHEMA_VERSION) { writeRaw(SNAPSHOT_KEY, text); return { state: m.state, status: 'migrated', note: `Đã nâng cấp dữ liệu từ phiên bản ${m.from} lên ${SCHEMA_VERSION}. Bản gốc được giữ lại.` } }
  return { state: m.state, status: 'ok' }
}

export const saveState = (s) => writeJSON(STATE_KEY, { ...s, schemaVersion: SCHEMA_VERSION })
