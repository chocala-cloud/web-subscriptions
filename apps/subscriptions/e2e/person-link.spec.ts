import { expect, type Page, test } from '@playwright/test';
import { buildCookieName, PERSON_LINK_BACKOFF_MS } from '@repo/utils';

const ATTEMPTS = PERSON_LINK_BACKOFF_MS.length + 1;
const BACKOFF_TOTAL_MS = PERSON_LINK_BACKOFF_MS.reduce((total, ms) => total + ms, 0);

const session = (personId: string | null) => ({
  status: 200,
  json: { identityId: 'identity-1', personId, expiresAt: '2099-01-01T00:00:00.000Z' },
});
const LINKED = session('person-1');
const UNLINKED = session(null);
const UNAUTHENTICATED = { status: 401 };

type RefreshAnswer = { status: number; json?: unknown };

// The browser calls /api/auth/refresh itself, so the route is faked in the page, not in the fake BFF
async function fakeRefresh(page: Page, answers: RefreshAnswer[]) {
  const stats = { calls: 0, inFlight: 0, maxInFlight: 0, answers };
  await page.route('**/api/auth/refresh', async (route) => {
    stats.calls++;
    stats.inFlight++;
    stats.maxInFlight = Math.max(stats.maxInFlight, stats.inFlight);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const answer = stats.answers.shift() ?? UNLINKED;
    stats.inFlight--;
    await route.fulfill(answer);
  });
  return stats;
}

test.describe('Person link', () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: buildCookieName('session'), value: 'linked', url: baseURL }]);
  });

  test('goes home as soon as the refresh brings the person', async ({ page }) => {
    const refresh = await fakeRefresh(page, [UNLINKED, LINKED]);

    await page.goto('/onboarding/link');

    await expect(page).toHaveURL('/');
    expect(refresh.calls).toBe(2);
  });

  test('stops with an error after the last attempt and retries on demand', async ({ page }) => {
    const refresh = await fakeRefresh(page, Array(ATTEMPTS).fill(UNLINKED));

    await page.goto('/onboarding/link');
    const retry = page.getByRole('button', { name: 'Try again' });
    await expect(retry).toBeVisible({ timeout: BACKOFF_TOTAL_MS + 10_000 });

    expect(refresh.calls).toBe(ATTEMPTS);
    expect(refresh.maxInFlight).toBe(1);

    refresh.answers.push(LINKED);
    await retry.click();

    await expect(page).toHaveURL('/');
    expect(refresh.calls).toBe(ATTEMPTS + 1);
  });

  test('sends a lost session to the login and back here', async ({ page }) => {
    await fakeRefresh(page, [UNAUTHENTICATED]);
    await page.route('**/api/auth/login?*', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Login</h1>' })
    );

    await page.goto('/onboarding/link');

    await expect(page).toHaveURL('/api/auth/login?returnTo=%2Fonboarding%2Flink');
  });
});
