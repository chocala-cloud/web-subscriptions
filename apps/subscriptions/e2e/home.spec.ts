import { expect, test } from '@playwright/test';
import { buildCookieName } from '@repo/utils';

const SESSION = buildCookieName('session');

test.describe('Subscriptions', () => {
  test('sends every signed-in person to the onboarding, for now', async ({ request }) => {
    const response = await request.get('/', {
      headers: { cookie: `${SESSION}=linked` },
      maxRedirects: 0,
    });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe('/onboarding/organization');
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
    await page.goto('/onboarding/organization');

    await page.getByRole('button', { name: 'Sign out' }).click();

    expect((await logout).method()).toBe('POST');
    expect((await logout).isNavigationRequest()).toBe(true);
    await expect(page.getByRole('heading', { name: 'Signed out' })).toBeVisible();
  });

  test('serves the icons and the manifest without a session', async ({ request }) => {
    for (const path of ['/icon', '/icon1', '/apple-icon', '/icons/192', '/icons/maskable']) {
      const response = await request.get(path, { maxRedirects: 0 });

      expect(response.status(), path).toBe(200);
      expect(response.headers()['content-type'], path).toBe('image/png');
    }
    const manifest = await request.get('/manifest.webmanifest', { maxRedirects: 0 });
    expect(manifest.status()).toBe(200);
  });

  test('leaves /api/* to the Amplify proxy', async ({ request }) => {
    const response = await request.get('/api/auth/login', { maxRedirects: 0 });

    expect(response.status()).toBe(404);
  });

  test('tells search engines to index nothing, pages and redirects alike', async ({ request }) => {
    const responses = await Promise.all([
      request.get('/onboarding/person', { headers: { cookie: `${SESSION}=unlinked` } }),
      request.get('/', { maxRedirects: 0 }),
      request.get('/no-such-page', { headers: { cookie: `${SESSION}=linked` } }),
    ]);

    expect(responses.map((response) => response.status())).toEqual([200, 307, 404]);
    for (const response of responses) {
      expect(response.headers()['x-robots-tag'], response.url()).toBe('noindex, nofollow');
    }
  });

  test('has no mock login outside mock mode', async ({ request }) => {
    const response = await request.get('/mock/login', { maxRedirects: 0 });

    expect(response.status()).toBe(404);
  });
});
