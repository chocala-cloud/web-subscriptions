import { defineConfig, devices } from '@playwright/test';

const PORT = 3000;
const CLARITY_PORT = 3003;
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://localhost:${PORT}`;

// Not via pnpm: pnpm doesn't forward SIGTERM and leaves the server orphaned
const nextServer = (port: number) =>
  `./node_modules/.bin/next ${process.env.CI ? 'start' : 'dev'} --port ${port}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { outputFolder: 'playwright-report', open: 'never' }], ['list']],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'landing',
      testIgnore: /\/clarity\//,
      use: { ...devices['Desktop Chrome'], baseURL },
    },
    // Against PLAYWRIGHT_BASE_URL only the landing project runs: the Clarity id is the deploy's own
    ...(process.env.PLAYWRIGHT_BASE_URL
      ? []
      : [
          {
            name: 'clarity',
            testMatch: /\/clarity\/.*\.spec\.ts$/,
            use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${CLARITY_PORT}` },
          },
        ]),
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : [
        {
          command: nextServer(PORT),
          // Over the developer's .env.local: the SEO tests read the canonical origin
          env: { NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}` },
          gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
          url: baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          // In CI it serves the build of `pnpm build:clarity` (.next-clarity)
          command: nextServer(CLARITY_PORT),
          env: {
            NEXT_PUBLIC_SITE_URL: `http://localhost:${CLARITY_PORT}`,
            NEXT_PUBLIC_CLARITY_PROJECT_ID: 'e2eclarity',
            NEXT_DIST_DIR: '.next-clarity',
          },
          gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
          url: `http://localhost:${CLARITY_PORT}`,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      ],
});
