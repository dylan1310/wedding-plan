import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages phục vụ app dưới /wedding-plan/ (PAGES_BASE do workflow đặt). iOS và chạy local giữ '/'.
  base: process.env.PAGES_BASE || '/',
})
