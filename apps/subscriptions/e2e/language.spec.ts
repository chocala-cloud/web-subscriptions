import { type BrowserContext, expect, test } from '@playwright/test';
import { buildCookieName } from '@repo/utils';

const SESSION = buildCookieName('session');

const signIn = (context: BrowserContext, baseURL: string | undefined, value: string) =>
  context.addCookies([{ name: SESSION, value, url: baseURL }]);

test.describe('Language from the browser', () => {
  test.use({ locale: 'es-CL' });

  test('shows the app in Spanish and signs the person up with it', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    const bodies: unknown[] = [];
    await page.route('**/api/v1/people', async (route) => {
      bodies.push(route.request().postDataJSON());
      await route.fulfill({ status: 400, json: {} });
    });
    await page.goto('/onboarding/person');

    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tus datos');
    await expect(page.getByText('Paso 1 de 2')).toBeVisible();
    await page.getByLabel('Nombre').fill('Ada');
    await page.getByLabel('Teléfono').fill('612345678');
    await page.getByLabel('Nacionalidad').selectOption('GB');
    await page.getByRole('button', { name: 'Continuar' }).click();

    await expect(page.getByText('No pudimos guardar tus datos')).toBeVisible();
    expect(bodies).toEqual([
      {
        firstName: 'Ada',
        email: 'ada@example.com',
        nationality: 'GB',
        locale: 'es',
        phones: [{ prefix: '+34', number: '612345678', type: 'MOBILE' }],
      },
    ]);
  });

  test('explains the form in Spanish', async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, 'unlinked');
    await page.goto('/onboarding/person');

    await page.getByRole('button', { name: 'Continuar' }).click();

    await expect(page.getByText('Ingresa tu nombre')).toBeVisible();
    await expect(page.getByText('Ingresa tu número de teléfono')).toBeVisible();
    await expect(page.getByText('Elige tu nacionalidad')).toBeVisible();
  });
});

test.describe('Language from the landing (?lang=)', () => {
  test.use({ locale: 'es-CL' });

  test('keeps it in an httpOnly cookie and takes it off the URL', async ({ request }) => {
    const response = await request.get('/onboarding/person?lang=en', {
      headers: { cookie: `${SESSION}=unlinked` },
      maxRedirects: 0,
    });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe('/onboarding/person');
    expect(response.headers()['set-cookie']).toMatch(/^avl-locale=en; .*HttpOnly/i);
  });

  test('wins over the browser from then on', async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, 'unlinked');

    await page.goto('/onboarding/person?lang=en');

    await expect(page).toHaveURL('/onboarding/person');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your details');
    await page.goto('/onboarding/organization');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('survives the login: it travels in returnTo', async ({ request }) => {
    const response = await request.get('/?lang=es', { maxRedirects: 0 });

    expect(response.headers().location).toBe('/api/auth/login?returnTo=%2F%3Flang%3Des');
  });

  test('ignores a language the app does not speak', async ({ request }) => {
    const response = await request.get('/onboarding?lang=fr', {
      headers: { cookie: `${SESSION}=unlinked` },
      maxRedirects: 0,
    });

    expect(response.headers().location).toBe('/onboarding/person');
    expect(response.headers()['set-cookie']).toBeUndefined();
  });
});
