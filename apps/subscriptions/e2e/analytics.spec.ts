import { expect, test } from '@playwright/test';
import { buildCookieName } from '@repo/utils';

const SESSION = buildCookieName('session');

test.describe('Without a Clarity project', () => {
  test.skip(!!process.env.PLAYWRIGHT_BASE_URL, 'A deployed app may measure with Clarity');

  test('loads no Clarity and asks for no consent, but links the policy', async ({
    page,
    context,
    baseURL,
  }) => {
    const clarityRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('clarity.ms')) clarityRequests.push(request.url());
    });
    await context.addCookies([{ name: SESSION, value: 'linked', url: baseURL }]);
    await page.goto('/onboarding/organization');
    const footer = page.getByRole('contentinfo');

    await expect(footer.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute(
      'href',
      'http://localhost:3000/en/privacy'
    );
    await expect(footer.getByRole('button', { name: 'Cookie preferences' })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Cookie preferences' })).toHaveCount(0);
    await expect(page.locator('#clarity-script')).toHaveCount(0);
    await expect(page.locator('body')).toHaveAttribute('data-clarity-mask', 'True');
    expect(clarityRequests).toEqual([]);
  });
});
