// Phần màn hình bị bàn phím che, đặt vào biến CSS --kb trên <html> (và lớp kb-open khi bàn phím đang mở).
// Dùng cho thanh hành động dính đáy (.form-actions) để nút Lưu luôn nằm trên bàn phím.
// - iOS (Capacitor): Keyboard.resize = "body" chỉ đổi chiều cao <body>, WebView không co lại, nên phần tử
//   fixed/sticky ở đáy vẫn nằm sau bàn phím. Lấy chiều cao từ sự kiện keyboardWillShow/WillHide của plugin.
// - Web: chiều cao bị che = innerHeight - (visualViewport.height + offsetTop).
// Chỉ dựa trên sự kiện, không dùng hẹn giờ.
import { isNative } from './share.js'

export function setKeyboardInset(px) {
  const v = Math.max(0, Math.round(+px || 0))
  const root = document.documentElement
  root.style.setProperty('--kb', v + 'px')
  root.classList.toggle('kb-open', v > 0)
}

export async function initKeyboardInset() {
  if (typeof window === 'undefined') return
  if (isNative()) {
    try {
      const { Keyboard } = await import('@capacitor/keyboard')
      await Keyboard.addListener('keyboardWillShow', (info) => setKeyboardInset(info?.keyboardHeight))
      await Keyboard.addListener('keyboardWillHide', () => setKeyboardInset(0))
    } catch { /* plugin thiếu: giữ --kb = 0 */ }
    return
  }
  const vv = window.visualViewport
  if (!vv) return
  const update = () => setKeyboardInset(window.innerHeight - (vv.height + vv.offsetTop))
  vv.addEventListener('resize', update)
  vv.addEventListener('scroll', update)
  update()
}
