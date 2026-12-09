import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  outputDir: '../test-results/e2e',
  timeout: 45000,
  expect: { timeout: 8000 },
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    channel: process.env.PLAYWRIGHT_CHANNEL === 'chromium' ? undefined : 'chrome',
    baseURL: 'http://127.0.0.1:5174/studyflow-landing/app/',
    timezoneId: 'Europe/Moscow',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'npm run e2e:api',
      cwd: '..',
      url: 'http://127.0.0.1:3002/api/health',
      reuseExistingServer: false,
      timeout: 30000,
    },
    {
      command: 'npm run dev:frontend -- --port 5174 --strictPort',
      cwd: '..',
      env: { VITE_API_URL: '/api', VITE_API_PROXY: 'http://127.0.0.1:3002' },
      url: 'http://127.0.0.1:5174/studyflow-landing/app/',
      reuseExistingServer: false,
      timeout: 30000,
    },
  ],
});
