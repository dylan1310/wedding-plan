import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Số phiên bản lấy từ package.json, kèm mã commit ngắn (nếu build trong git) để biết bản nào đang chạy.
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
let commit = ''
try { commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() } catch { /* không có git */ }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version),
    'import.meta.env.VITE_APP_COMMIT': JSON.stringify(commit),
  },
  // GitHub Pages phục vụ app dưới /wedding-plan/ (PAGES_BASE do workflow đặt). iOS và chạy local giữ '/'.
  base: process.env.PAGES_BASE || '/',
})
