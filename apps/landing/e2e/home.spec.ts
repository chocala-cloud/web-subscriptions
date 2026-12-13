import { expect, test } from '@playwright/test';

const HOMES = [
  {
    path: '/',
    lang: 'es',
    badge: 'En construcción',
    signUp: 'Crear cuenta',
    signIn: 'Iniciar sesión',
    policy: { name: 'política de privacidad', path: '/privacy' },
    other: { path: '/en', lang: 'en', name: 'English' },
  },
  {
    path: '/en',
    lang: 'en',
    badge: 'Under construction',
    signUp: 'Sign up',
    signIn: 'Sign in',
    policy: { name: 'privacy policy', path: '/en/privacy' },
    other: { path: '/', lang: 'es', name: 'Español' },
  },
] as const;

for (const home of HOMES) {
  test.describe(`Landing ${home.path}`, () => {
    test('announces it is under construction, in its language', async ({ page }) => {
      await page.goto(home.path);

      await expect(page.locator('html')).toHaveAttribute('lang', home.lang);
      await expect(page.getByRole('heading', { level: 1 })).toContainText('chócala');
      await expect(page.getByText(home.badge)).toBeVisible();
    });

    test('links sign-in and sign-up to the BFF login, back to the app in this language', async ({
      page,
    }) => {
      await page.goto(home.path);

      const returnTo = `returnTo=${encodeURIComponent(`/?lang=${home.lang}`)}`;
      await expect(page.getByRole('link', { name: home.signIn })).toHaveAttribute(
        'href',
        new RegExp(`/api/auth/login\\?${returnTo}$`)
      );
      await expect(page.getByRole('link', { name: home.signUp })).toHaveAttribute(
        'href',
        new RegExp(`/api/auth/login\\?screen=signup&${returnTo}$`)
      );
    });

    test('points to the privacy policy before anyone signs up', async ({ page }) => {
      await page.goto(home.path);

      await expect(
        page.getByRole('main').getByRole('link', { name: home.policy.name, exact: true })
      ).toHaveAttribute('href', home.policy.path);
    });

    test('links to the other language with a plain link', async ({ page }) => {
      await page.goto(home.path);
      const link = page.getByRole('link', { name: home.other.name });

      await expect(link).toHaveAttribute('hreflang', home.other.lang);
      await link.click();

      await expect(page).toHaveURL(home.other.path);
      await expect(page.locator('html')).toHaveAttribute('lang', home.other.lang);
    });
  });
}

test.describe('Landing', () => {
  test('serves Spanish at the root whatever language the browser asks for', async ({ request }) => {
    const response = await request.get('/', {
      headers: { 'accept-language': 'en-US,en;q=0.9' },
      maxRedirects: 0,
    });

    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('<html lang="es"');
  });

  test('answers 404 to an unknown page in either language', async ({ request }) => {
    for (const path of ['/no-existe', '/en/no-existe']) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test('stacks on mobile without horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    await expect(page.getByRole('link', { name: 'Crear cuenta' })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
