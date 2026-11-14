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
// Đánh dấu đã chép dữ liệu cũ từ localStorage của WebView sang kho native (chỉ một lần trong đời cài đặt).
// Không bao giờ bị xoá khi xoá dữ liệu, nên dữ liệu đã xoá không thể "sống lại" từ bản sao cũ trong WebView.
export const NATIVE_IMPORTED_KEY = 'pc-native-imported'

let cache = null // Map khi chạy native; null khi chạy trên web
let prefs = null
let failed = false // native nhưng không mở được kho: KHÔNG lùi về kho tạm, mọi lần ghi bị từ chối
let secure = null // Keychain (iOS) qua capacitor-secure-storage-plugin; null trên web
const secrets = new Map() // bản sao trong RAM của các bí mật (khoá API)

// Lỗi ghi native xảy ra bất đồng bộ: theo dõi theo từng khoá (lần ghi mới nhất), báo cho UI qua listener.
const failedKeys = new Set()
const latestWrite = new Map()
const listeners = new Set()
let seq = 0
export const nativeWriteFailedFlag = () => failedKeys.size > 0
export const onWriteStatus = (cb) => { listeners.add(cb); return () => listeners.delete(cb) }
const notify = () => { const f = failedKeys.size > 0; for (const cb of listeners) { try { cb(f) } catch { /* ignore */ } } }
// 'ok' | 'failed' (native không khởi tạo được)
export const storageStatus = () => (failed ? 'failed' : 'ok')

const withTimeout = (p, ms) => (ms > 0 ? Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]) : p)

// opts chỉ dùng cho kiểm thử: { native, prefs, secure, timeoutMs }
export async function initStorage(opts = {}) {
  cache = null; prefs = null; secure = null; failed = false
  secrets.clear(); failedKeys.clear(); latestWrite.clear(); pending.clear()
  let native = opts.native
  if (native === undefined) { try { const { Capacitor } = await import('@capacitor/core'); native = Capacitor.isNativePlatform() } catch { native = false } }
  if (!native) return { native: false }
  try {
    await withTimeout((async () => {
      const p = opts.prefs || (await import('@capacitor/preferences')).Preferences
      const { keys } = await p.keys()
      const m = new Map()
      for (const k of keys) { const { value } = await p.get({ key: k }); if (value !== null) m.set(k, value) }
      if (!m.has(NATIVE_IMPORTED_KEY)) {
        // Lần chạy đầu (kho native trống): chép (không xoá) dữ liệu cũ từ localStorage của WebView sang kho native.
        if (m.size === 0) {
          const old = []
          try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && (k.startsWith('pc') || k === STATE_KEY)) { const v = localStorage.getItem(k); if (v !== null) old.push([k, v]) } } } catch { /* WebView không cho đọc: coi như không có dữ liệu cũ */ }
          for (const [k, v] of old) { await p.set({ key: k, value: v }); m.set(k, v) } // lỗi ghi -> khởi tạo thất bại, thử lại lần sau
        }
        const at = new Date().toISOString(); await p.set({ key: NATIVE_IMPORTED_KEY, value: at }); m.set(NATIVE_IMPORTED_KEY, at)
      }
      prefs = p; cache = m
    })(), opts.timeoutMs ?? 10000)
  } catch {
    // Không mở được kho native: KHÔNG ghi vào localStorage của WebView (kho tạm có thể bị iOS dọn và
    // sẽ bị bỏ qua ở lần mở sau). Ứng dụng hiển thị màn hình lỗi và cho thử lại; dữ liệu cũ không bị đụng tới.
    cache = null; prefs = null; failed = true
    return { native: true, error: true }
  }
  try { // Keychain cho bí mật. Lỗi ở đây không được làm hỏng dữ liệu thường.
    const s = opts.secure || (await import('capacitor-secure-storage-plugin')).SecureStoragePlugin
    const { value } = await withTimeout(s.keys(), opts.timeoutMs ?? 10000)
    for (const k of value) { try { secrets.set(k, (await s.get({ key: k })).value) } catch { /* bỏ qua khoá hỏng */ } }
    secure = s
  } catch { secure = null; secrets.clear() } // vd. bản build không ký (không có quyền Keychain): lùi về kho thường
  return { native: true, keys: cache.size, keychain: !!secure }
}

const pending = new Set()
// Ghi native: lần ghi mới nhất của khoá quyết định khoá đó đang lỗi hay đã lưu được.
const track = (k, p) => {
  const id = ++seq; latestWrite.set(k, id)
  const q = p.then(
    () => { if (latestWrite.get(k) === id && failedKeys.delete(k)) notify() },
    () => { if (latestWrite.get(k) === id && !failedKeys.has(k)) { failedKeys.add(k); notify() } },
  ).finally(() => pending.delete(q))
  pending.add(q); return q
}
// Chờ mọi lần ghi native đang dở. Trả về true nếu không còn khoá nào lỗi.
export const flushStorage = async () => { while (pending.size) await Promise.all([...pending]); return failedKeys.size === 0 }
// Trạng thái ghi tại thời điểm gọi (chỉ đọc, không chờ). Không bao giờ báo "đã lưu" khi còn lần ghi đang chạy
// hoặc kho native không mở được. { ok: đã lưu hết, pending: số lần ghi đang chạy, failed: số khoá có lần ghi gần nhất lỗi }
export const writeStatus = () => ({ ok: !failed && pending.size === 0 && failedKeys.size === 0, pending: pending.size, failed: failedKeys.size })
// Phát lại cờ lỗi ghi cho UI (listener chỉ cập nhật state đồng bộ) rồi trả writeStatus(). Không chờ và không
// đụng tới các lần ghi đang chạy; lần ghi xong sau đó tự cập nhật cờ lỗi qua track().
export const recheckWriteStatus = () => { notify(); return writeStatus() }

export const readRaw = (k) => { if (failed) return null; if (cache) return cache.has(k) ? cache.get(k) : null; try { return localStorage.getItem(k) } catch { return null } }
export const writeRaw = (k, v) => {
  if (failed) return false
  if (cache) { cache.set(k, v); track(k, prefs.set({ key: k, value: v })); return failedKeys.size === 0 }
  try { localStorage.setItem(k, v); return true } catch { return false }
}
export const removeRaw = (k) => {
  if (failed) return false
  if (cache) { cache.delete(k); track(k, prefs.remove({ key: k })); return failedKeys.size === 0 }
  try { localStorage.removeItem(k); return true } catch { return false }
}
// Xoá một khoá khỏi localStorage của WebView (trên iOS là bản sao cũ trước khi có kho native).
export const removeWebViewCopy = (k) => { try { localStorage.removeItem(k) } catch { /* ignore */ } }
// Bí mật (khoá API): web -> localStorage như cũ; iOS -> Keychain (đồng bộ nhờ bản sao RAM).
export const secretsAvailable = () => !!secure
export const readSecret = (k) => (secure ? (secrets.has(k) ? secrets.get(k) : null) : readRaw(k))
export const writeSecret = (k, v) => {
  if (!secure) return writeRaw(k, v)
  secrets.set(k, v); track('secret:' + k, secure.set({ key: k, value: v })); return failedKeys.size === 0
}
export const removeSecret = (k) => { if (!secure) return removeRaw(k); secrets.delete(k); track('secret:' + k, secure.remove({ key: k })); return failedKeys.size === 0 }
export const readJSON = (k, fallback) => { try { const v = readRaw(k); return v === null ? fallback : JSON.parse(v) } catch { return fallback } }
// Đọc JSON và kiểm tra kiểu ('object' | 'array'); dữ liệu hỏng/sai kiểu -> fallback, không bao giờ ném lỗi.
export const readJSONAs = (k, type, fallback) => {
  const v = readJSON(k, undefined)
  const okType = type === 'array' ? Array.isArray(v) : !!v && typeof v === 'object' && !Array.isArray(v)
  return okType ? v : fallback
}
export const writeJSON = (k, v) => writeRaw(k, JSON.stringify(v))
export const storageAvailable = () => { if (failed) return false; if (cache) return true; try { const t = '__pc_test'; localStorage.setItem(t, '1'); localStorage.removeItem(t); return true } catch { return false } }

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
  if (failed) return { state: initialState(), status: 'unavailable', note: 'Không mở được bộ nhớ trên thiết bị. Dữ liệu đã lưu không bị thay đổi.' }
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
