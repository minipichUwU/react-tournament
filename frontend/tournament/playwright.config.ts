import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://localhost:5130',
    headless: true,
  },
  webServer: {
    command: 'npm run dev -- --port 5130',
    url: 'http://localhost:5130',
    reuseExistingServer: true,
  },
})
