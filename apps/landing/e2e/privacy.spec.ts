import { expect, test } from '@playwright/test';

const POLICIES = [
  { path: '/privacy', lang: 'es', home: '/', title: 'Política de privacidad', other: 'English' },
  { path: '/en/privacy', lang: 'en', home: '/en', title: 'Privacy policy', other: 'Español' },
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

    test('names who to write to and the Clarity cookies', async ({ page }) => {
      await page.goto(policy.path);

      await expect(
        page.getByRole('link', { name: 'anderson.gonzalez@avila-labs.dev' })
      ).toHaveAttribute('href', 'mailto:anderson.gonzalez@avila-labs.dev');
      for (const cookie of ['_clck', '_clsk', 'MUID']) {
        await expect(page.getByText(cookie, { exact: true })).toBeVisible();
      }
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
