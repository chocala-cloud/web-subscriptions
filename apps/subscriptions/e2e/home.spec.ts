import { expect, test } from '@playwright/test';
import { buildCookieName } from '@repo/utils';

const SESSION = buildCookieName('session');

test.describe('Subscriptions', () => {
  test('renders the home page for a session the BFF knows', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: SESSION, value: 'linked', url: baseURL }]);
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('My subscription');
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  });

  test('sends visitors without a session to the BFF login', async ({ request }) => {
    const response = await request.get('/', { maxRedirects: 0 });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe('/api/auth/login?returnTo=%2F');
  });

  test('keeps the requested page in returnTo', async ({ request }) => {
    const response = await request.get('/billing?tab=invoices', { maxRedirects: 0 });

    expect(response.headers().location).toBe(
      '/api/auth/login?returnTo=%2Fbilling%3Ftab%3Dinvoices'
    );
  });

  test('sends a session the BFF no longer knows to the login', async ({ request }) => {
    const response = await request.get('/', {
      headers: { cookie: `${SESSION}=revoked` },
      maxRedirects: 0,
    });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe('/api/auth/login?returnTo=%2F');
  });

  test('shows an error, not the login, when the BFF fails', async ({ request }) => {
    const response = await request.get('/', {
      headers: { cookie: `${SESSION}=broken` },
      maxRedirects: 0,
    });

    expect(response.status()).toBe(500);
    expect(response.headers().location).toBeUndefined();
  });

  test('signs out with a top-level POST to the BFF', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: SESSION, value: 'linked', url: baseURL }]);
    const logout = page.waitForRequest('**/api/auth/logout');
    await page.route('**/api/auth/logout', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Signed out</h1>' })
    );
    await page.goto('/');

    await page.getByRole('button', { name: 'Sign out' }).click();

    expect((await logout).method()).toBe('POST');
    expect((await logout).isNavigationRequest()).toBe(true);
    await expect(page.getByRole('heading', { name: 'Signed out' })).toBeVisible();
  });

  test('leaves /api/* to the Amplify proxy', async ({ request }) => {
    const response = await request.get('/api/auth/login', { maxRedirects: 0 });

    expect(response.status()).toBe(404);
  });
});
