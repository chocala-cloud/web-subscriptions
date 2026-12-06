// Stand-in for @/lib/env, wired with vi.mock in each test file
const DEFAULT_ENV = {
  NEXT_PUBLIC_SUBSCRIPTIONS_URL: 'https://app.chocala.cloud',
  NEXT_PUBLIC_MOCK_MODE: false,
  NEXT_PUBLIC_SITE_URL: 'https://chocala.cloud',
  NEXT_PUBLIC_SEO_INDEXABLE: true,
};

export const testEnv = { ...DEFAULT_ENV };

export function resetTestEnv(): void {
  Object.assign(testEnv, DEFAULT_ENV);
}
