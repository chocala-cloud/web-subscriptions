import { defineConfig, devices } from '@playwright/test';
import { MOCK_USER } from './e2e/mock/mock-user';

const PORT = 3001;
const MOCK_PORT = 3002;
const FAKE_BFF_PORT = 3101;
const ORIGIN_SECRET_NAME = 'e2e/cdk-platform-infra/waf/origin-verify';
const LANDING_URL = 'http://localhost:3000';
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
      name: 'bff',
      testIgnore: /\/mock\//,
      use: { ...devices['Desktop Chrome'], baseURL },
    },
    // A deployed app is never in mock mode: against PLAYWRIGHT_BASE_URL only the BFF project runs
    ...(process.env.PLAYWRIGHT_BASE_URL
      ? []
      : [
          {
            name: 'mock',
            testMatch: /\/mock\/.*\.spec\.ts$/,
            use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${MOCK_PORT}` },
          },
        ]),
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : [
        {
          command: 'node e2e/fake-bff.mjs',
          env: { FAKE_BFF_PORT: String(FAKE_BFF_PORT), ORIGIN_SECRET_NAME },
          port: FAKE_BFF_PORT,
          reuseExistingServer: !process.env.CI,
        },
        {
          command: nextServer(PORT),
          // Over the developer's .env.local: this project needs the BFF path, never mock mode
          env: {
            NEXT_PUBLIC_LANDING_URL: LANDING_URL,
            NEXT_PUBLIC_MOCK_MODE: 'false',
            WEB_API_URL: `http://localhost:${FAKE_BFF_PORT}`,
            // The SSR reads the origin secret with the real SDK, from the fake BFF's Secrets Manager
            WEB_API_ORIGIN_SECRET_NAME: ORIGIN_SECRET_NAME,
            AWS_ENDPOINT_URL_SECRETS_MANAGER: `http://localhost:${FAKE_BFF_PORT}`,
            AWS_REGION: 'eu-west-1',
            AWS_ACCESS_KEY_ID: 'e2e',
            AWS_SECRET_ACCESS_KEY: 'e2e',
          },
          gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
          // Not `url`: it follows the middleware redirect to /api, which only exists behind Amplify
          port: PORT,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          // In CI it serves the mock build of `pnpm build:mock` (.next-mock), with a fake Clarity id
          command: nextServer(MOCK_PORT),
          env: {
            NEXT_PUBLIC_LANDING_URL: LANDING_URL,
            NEXT_PUBLIC_MOCK_MODE: 'true',
            NEXT_PUBLIC_CLARITY_PROJECT_ID: 'e2eclarity',
            NEXT_DIST_DIR: '.next-mock',
            MOCK_USER_EMAIL: MOCK_USER.email,
            MOCK_USER_PASSWORD: MOCK_USER.password,
            MOCK_USER_HAS_PERSON: 'false',
            MOCK_LATENCY_MS: '0',
          },
          gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
          port: MOCK_PORT,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      ],
});
