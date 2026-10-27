import { expect, test } from '@playwright/test';
import { buildCookieName } from '@repo/utils';

test.describe('Subscriptions', () => {
  test('renders the home page with a session cookie', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: buildCookieName('session'), value: 'e2e', url: baseURL }]);
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
  });

  test('sends visitors without a session to the BFF login', async ({ request }) => {
    const response = await request.get('/', { maxRedirects: 0 });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe('/api/auth/login');
  });

  test('leaves /api/* to the Amplify proxy', async ({ request }) => {
    const response = await request.get('/api/auth/login', { maxRedirects: 0 });

    expect(response.status()).toBe(404);
  });
});
