import type { Page } from '@playwright/test';
import { buildCookieName } from '@repo/utils';
import { expect, test } from './fixtures';
import { MOCK_USER } from './mock-user';

const ORGANIZATION_HEADING = 'Your organization';

async function signIn(page: Page, password = MOCK_USER.password) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
  await page.getByLabel('Email').fill(MOCK_USER.email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

// Each test signs in on its own, so each one gets its own fake user from the seed
test.describe('Mock mode', () => {
  test('sends a visitor to the mock login, not to the BFF', async ({ request }) => {
    const response = await request.get('/onboarding', { maxRedirects: 0 });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe('/mock/login?returnTo=%2Fonboarding');
  });

  test('refuses a wrong password and stays on the login', async ({ page }) => {
    await page.goto('/mock/login');

    await signIn(page, 'not-the-password');

    await expect(page.getByText('Wrong email or password.')).toBeVisible();
    await expect(page).toHaveURL('/mock/login');
  });

  test('walks the whole onboarding with the fake user', async ({ page }) => {
    await page.goto('/');
    await signIn(page);

    await expect(page).toHaveURL('/onboarding/person');
    await expect(page.getByLabel('Email')).toHaveValue(MOCK_USER.email);
    await page.getByLabel('First name').fill('Ada');
    await page.getByLabel('Nationality').selectOption('GB');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);
  });

  test('signs out to the landing and ends the session', async ({ page }) => {
    await page.route('http://localhost:3000/**', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Landing</h1>' })
    );
    await page.goto('/onboarding');
    await signIn(page);
    await expect(page).toHaveURL('/onboarding/person');

    await page.getByRole('button', { name: 'Sign out' }).click();

    await expect(page.getByRole('heading', { name: 'Landing' })).toBeVisible();
    await page.goto('/onboarding');
    await expect(page).toHaveURL('/mock/login?returnTo=%2Fonboarding');
  });

  test('sends a session the dev server forgot to the mock login', async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      { name: buildCookieName('session'), value: 'from-before-a-restart', url: baseURL },
    ]);

    await page.goto('/onboarding');

    await expect(page).toHaveURL('/mock/login?returnTo=%2Fonboarding');
  });
});

test.describe('Mock mode, from the Spanish landing', () => {
  test('keeps the landing language through the mock login', async ({ page }) => {
    await page.goto(`/mock/login?returnTo=${encodeURIComponent('/?lang=es')}`);
    await signIn(page);

    await expect(page).toHaveURL('/onboarding/person');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tus datos');
  });
});
