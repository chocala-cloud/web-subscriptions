import { defineConfig, devices } from '@playwright/test';

const PORT = 3000;
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { outputFolder: 'playwright-report', open: 'never' }], ['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        // Not via pnpm: pnpm doesn't forward SIGTERM and leaves the server orphaned
        command: `./node_modules/.bin/next ${process.env.CI ? 'start' : 'dev'} --port ${PORT}`,
        // Over the developer's .env.local: the SEO tests read the canonical origin
        env: { NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}` },
        gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
