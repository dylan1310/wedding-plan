// Vòng đời ứng dụng (P1.2a/b).
// - Khi app rời tiền cảnh (iOS: appStateChange isActive=false / pause; web: visibilitychange hidden / pagehide):
//   chờ mọi lần ghi native đang dở xong, có giới hạn thời gian.
// - Khi app quay lại: chờ lần flush trước và các lần ghi còn dở, rồi phát lại trạng thái ghi để lỗi ghi xảy ra
//   lúc chạy nền hiện ra ngay (DataNotice) thay vì im lặng.
// Đây chỉ là lớp bổ sung: store đã phát lệnh ghi native ngay khi dữ liệu đổi. iOS không cho thêm thời gian chạy nền
// (plugin App/Preferences không gọi beginBackgroundTask), nên flush ở đây không phải là bảo đảm lưu.
//
// Kết quả của background()/resume(): { ok, timedOut, pending, failed }
//   ok=true chỉ khi mọi lần ghi đã xong VÀ không khoá nào lỗi. Quá giờ (timedOut) luôn là ok=false;
//   các lần ghi vẫn tiếp tục chạy và trạng thái cuối được kiểm lại ở resume() hoặc recheckWriteStatus().
// Không bao giờ chặn UI; background()/resume() không ném lỗi.
import { flushStorage, recheckWriteStatus, writeStatus } from '../storage.js'

export const FLUSH_TIMEOUT_MS = 4000

// Chờ flush tối đa ms; luôn huỷ timer khi xong.
function flushWithin(ms) {
  let timer
  const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve(true), ms) })
  return Promise.race([flushStorage().then(() => false, () => false), timeout])
    .then((timedOut) => { const s = writeStatus(); return { ...s, ok: s.ok && !timedOut, timedOut } })
    .finally(() => clearTimeout(timer))
}

let active = null // Promise<handle> của lần đăng ký đang hiệu lực (chống đăng ký trùng)

// Đăng ký một lần duy nhất; gọi lại trả về cùng handle. Đăng ký lỗi -> đã gỡ phần đăng ký dở, promise bị reject
// và không được giữ lại, nên lần gọi sau có thể thử lại.
// deps chỉ dùng cho kiểm thử: { native, app, win, doc, timeoutMs }
export function registerLifecycle(deps = {}) {
  if (active) return active
  const p = register(deps, () => { if (active === p) active = null })
    .catch((e) => { if (active === p) active = null; throw e })
  active = p
  return p
}

async function register(deps, release) {
  const timeoutMs = deps.timeoutMs ?? FLUSH_TIMEOUT_MS
  const win = deps.win ?? (typeof window !== 'undefined' ? window : null)
  const doc = deps.doc ?? (typeof document !== 'undefined' ? document : null)
  let lastFlush = Promise.resolve(null) // null: chưa có lần chạy nền nào

  const background = () => { lastFlush = flushWithin(timeoutMs); return lastFlush }
  const resume = async () => {
    await lastFlush
    const r = await flushWithin(timeoutMs)
    const s = recheckWriteStatus()
    return { ...s, ok: s.ok && !r.timedOut, timedOut: r.timedOut }
  }

  const off = []
  const unregister = () => {
    for (const f of off.splice(0)) { try { f() } catch { /* ignore */ } }
    release()
  }
  try {
    let native = deps.native
    if (native === undefined) { try { const { Capacitor } = await import('@capacitor/core'); native = Capacitor.isNativePlatform() } catch { native = false } }
    if (native) {
      const app = deps.app || (await import('@capacitor/app')).App
      const add = async (ev, fn) => { const h = await app.addListener(ev, fn); off.push(() => { Promise.resolve(h.remove()).catch(() => {}) }) }
      await add('appStateChange', ({ isActive }) => { if (isActive) resume(); else background() })
      await add('pause', () => { background() })
      await add('resume', () => { resume() })
    }
    // Trên iOS, WKWebView cũng bắn các sự kiện này: flush lặp lại là vô hại (idempotent).
    if (doc) {
      const vis = () => { if (doc.visibilityState === 'hidden') background(); else resume() }
      doc.addEventListener('visibilitychange', vis); off.push(() => doc.removeEventListener('visibilitychange', vis))
    }
    if (win) {
      const hide = () => { background() }
      win.addEventListener('pagehide', hide); off.push(() => win.removeEventListener('pagehide', hide))
    }
  } catch (e) {
    unregister()
    throw new Error('Không đăng ký được sự kiện vòng đời ứng dụng', { cause: e })
  }
  // lastBackground(): promise kết quả của lần chạy nền gần nhất (null nếu chưa có) — cho chẩn đoán và kiểm thử.
  return { background, resume, lastBackground: () => lastFlush, unregister }
}
