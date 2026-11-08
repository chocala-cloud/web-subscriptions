import { defineConfig, devices } from '@playwright/test';

const PORT = 3001;
const FAKE_BFF_PORT = 3101;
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
    : [
        {
          command: 'node e2e/fake-bff.mjs',
          env: { FAKE_BFF_PORT: String(FAKE_BFF_PORT) },
          port: FAKE_BFF_PORT,
          reuseExistingServer: !process.env.CI,
        },
        {
          // Not via pnpm: pnpm doesn't forward SIGTERM and leaves the server orphaned
          command: `./node_modules/.bin/next ${process.env.CI ? 'start' : 'dev'} --port ${PORT}`,
          // Over the developer's .env.local: the E2E needs the BFF path, never mock mode
          env: {
            NEXT_PUBLIC_LANDING_URL: 'http://localhost:3000',
            NEXT_PUBLIC_MOCK_MODE: 'false',
            WEB_API_URL: `http://localhost:${FAKE_BFF_PORT}`,
          },
          gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
          // Not `url`: it follows the middleware redirect to /api, which only exists behind Amplify
          port: PORT,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      ],
});
