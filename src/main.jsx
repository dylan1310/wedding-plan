import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from './store.jsx'
import App from './App.jsx'
import './index.css'
import { initStorage } from './storage.js'
import { StorageUnavailable } from './Recovery.jsx'

// Nạp kho lưu trữ (native trên iOS) trước khi render để loadState đồng bộ đọc đúng dữ liệu.
// Nếu kho native không mở được (hoặc treo quá 10 giây), hiện màn hình lỗi thay vì chạy với kho tạm.
initStorage().then(
  (r) => r,
  () => ({ error: true }),
).then((r) => {
  const root = createRoot(document.getElementById('root'))
  if (r?.error) return root.render(<StorageUnavailable />)
  root.render(<BrowserRouter><Provider><App /></Provider></BrowserRouter>)
})
