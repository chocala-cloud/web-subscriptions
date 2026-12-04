import { expect, test } from '@playwright/test';
import { buildCookieName } from '@repo/utils';

const SESSION = buildCookieName('session');
// playwright.config.ts starts it with ORIGIN_SECRET_NAME: it enforces the header like the WAF
const FAKE_BFF = 'http://localhost:3101';

test.describe('Origin verify under the WAF enforce mode', () => {
  test.skip(!!process.env.PLAYWRIGHT_BASE_URL, 'needs the fake BFF');

  test('the BFF refuses a call without the origin header, like API Gateway', async ({
    request,
  }) => {
    const response = await request.get(`${FAKE_BFF}/v1/people/me`, {
      headers: { cookie: `${SESSION}=linked` },
    });

    expect(response.status()).toBe(401);
  });

  test('the SSR reads the secret and its pages still load', async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: SESSION, value: 'unlinked', url: baseURL }]);
    await page.goto('/onboarding/person');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your details');
    await expect(page.getByLabel('Email')).toHaveValue('ada@example.com');
  });
});
