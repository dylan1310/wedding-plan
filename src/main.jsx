import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from './store.jsx'
import App from './App.jsx'
import './index.css'
import { initStorage } from './storage.js'
import { StorageUnavailable } from './Recovery.jsx'
import { registerLifecycle } from './platform/lifecycle.js'
import { initStatusBar } from './platform/native.js'
import { initKeyboardInset } from './platform/keyboard.js'

// Nạp kho lưu trữ (native trên iOS) trước khi render để loadState đồng bộ đọc đúng dữ liệu.
// Nếu kho native không mở được (hoặc treo quá 10 giây), hiện màn hình lỗi thay vì chạy với kho tạm.
initStorage().then(
  (r) => r,
  () => ({ error: true }),
).then((r) => {
  const root = createRoot(document.getElementById('root'))
  if (r?.error) return root.render(<StorageUnavailable />)
  root.render(<BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'}><Provider><App /></Provider></BrowserRouter>)
  // Chỉ khi kho mở được và app đã render: đăng ký vòng đời (không chặn render). Đăng ký lỗi không làm mất dữ liệu
  // (store vẫn ghi ngay khi dữ liệu đổi) nhưng phải hiện rõ trong console để chẩn đoán.
  registerLifecycle().catch((e) => console.error('[lifecycle] đăng ký thất bại:', e, e?.cause))
  initStatusBar()
  initKeyboardInset()
})
