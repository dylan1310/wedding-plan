import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from './store.jsx'
import App from './App.jsx'
import './index.css'
import { initStorage } from './storage.js'

// Nạp kho lưu trữ (native trên iOS) trước khi render để loadState đồng bộ đọc đúng dữ liệu.
initStorage().finally(() => {
  createRoot(document.getElementById('root')).render(
    <BrowserRouter><Provider><App /></Provider></BrowserRouter>
  )
})
