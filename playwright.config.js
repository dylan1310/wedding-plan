import { defineConfig } from '@playwright/test'

// Dùng Chrome cài sẵn (channel) để không phải tải trình duyệt. Mỗi test dùng context riêng, không đụng phiên Chrome của người dùng.
export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  retries: 0,
  workers: 2,
  reporter: [['list'], ['json', { outputFile: 'test-results/report.json' }]],
  use: { baseURL: 'http://localhost:4173', channel: 'chrome', headless: true, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  webServer: { command: 'npm run build && npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: false, timeout: 120000 },
})
