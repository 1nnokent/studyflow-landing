import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './visual',
  outputDir: '../test-results/visual',
  workers: 1,
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  expect: { toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.01 } },
  use: {
    ...devices['Desktop Chrome'],
    channel: process.env.PLAYWRIGHT_CHANNEL === 'chromium' ? undefined : 'chrome',
    baseURL: 'http://127.0.0.1:6006',
    viewport: { width: 480, height: 640 },
  },
  webServer: {
    command: 'npm run storybook',
    cwd: '..',
    url: 'http://127.0.0.1:6006',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
