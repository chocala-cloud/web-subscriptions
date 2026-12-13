import { expect, test } from '@playwright/test';

const POLICIES = [
  {
    path: '/privacy',
    lang: 'es',
    home: '/',
    title: 'Política de privacidad',
    other: 'English',
    app: 'Qué datos tratamos en la app',
    necessary: 'Necesarias',
    analytics: 'De medición',
  },
  {
    path: '/en/privacy',
    lang: 'en',
    home: '/en',
    title: 'Privacy policy',
    other: 'Español',
    app: 'What we collect in the app',
    necessary: 'Necessary',
    analytics: 'Measurement',
  },
] as const;

for (const policy of POLICIES) {
  test.describe(`Privacy policy ${policy.path}`, () => {
    test('is linked from the foot of the home page', async ({ page }) => {
      await page.goto(policy.home);
      await page.getByRole('contentinfo').getByRole('link', { name: policy.title }).click();

      await expect(page).toHaveURL(policy.path);
      await expect(page.locator('html')).toHaveAttribute('lang', policy.lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(policy.title);
    });

    test('names who to write to and covers the app', async ({ page }) => {
      await page.goto(policy.path);

      await expect(
        page.getByRole('link', { name: 'anderson.gonzalez@avila-labs.dev' })
      ).toHaveAttribute('href', 'mailto:anderson.gonzalez@avila-labs.dev');
      await expect(page.getByRole('heading', { level: 2, name: policy.app })).toBeVisible();
    });

    test('lists the cookies in two tables, measurement only with Clarity', async ({ page }) => {
      await page.goto(policy.path);

      const necessary = page.getByRole('table', { name: policy.necessary });
      for (const cookie of ['__Host-avl-session', '__Host-avl-login', 'avl-consent', 'cognito']) {
        await expect(necessary.getByRole('rowheader', { name: cookie, exact: true })).toBeVisible();
      }
      await expect(
        page.getByRole('table', { name: policy.analytics }).getByRole('rowheader')
      ).toHaveText(['_clck', '_clsk']);
      await expect(page.getByText('MUID')).toHaveCount(0);
    });

    test('carries its own canonical and links the other language', async ({ page }) => {
      await page.goto(policy.path);

      expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toMatch(
        new RegExp(`${policy.path}$`)
      );
      await expect(page.getByRole('link', { name: policy.other })).toHaveAttribute(
        'href',
        policy.lang === 'es' ? '/en/privacy' : '/privacy'
      );
    });
  });
}

test.describe('Without a Clarity project', () => {
  test.skip(!!process.env.PLAYWRIGHT_BASE_URL, 'A deployed landing may measure with Clarity');

  test('loads no Clarity and asks for no consent', async ({ page }) => {
    const clarityRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('clarity.ms')) clarityRequests.push(request.url());
    });
    await page.goto('/');

    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Preferencias de cookies' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Preferencias de cookies' })).toHaveCount(0);
    await expect(page.locator('#clarity-script')).toHaveCount(0);
    expect(clarityRequests).toEqual([]);
  });
});
