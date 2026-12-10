import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  // One shared test database, so tests run one at a time.
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  snapshotPathTemplate: '{testDir}/screenshots/{arg}-{projectName}{ext}',
  updateSnapshots: process.env.CI ? 'none' : 'changed',
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },
  use: {
    // run.sh sets this from SHELL_PORT in shell/.env.e2e.
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }],
})
