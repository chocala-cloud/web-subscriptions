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

async function giveDetails(page: Page) {
  await expect(page).toHaveURL('/onboarding/person');
  await page.getByLabel('First name').fill('Ada');
  await page.getByLabel('Phone').fill('612345678');
  await page.getByLabel('Nationality').selectOption('GB');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);
}

// Each test signs in on its own, so each one gets its own fake user from the seed
test.describe('Mock mode', () => {
  test.use({ timezoneId: 'Europe/Madrid' });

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

  test('walks the whole onboarding with the fake user, up to the done screen', async ({ page }) => {
    await page.goto('/');
    await signIn(page);

    await expect(page).toHaveURL('/onboarding/person');
    await expect(page.getByLabel('Email')).toHaveValue(MOCK_USER.email);
    await expect(page.getByLabel('Email')).not.toBeEditable();
    await page.reload();
    await giveDetails(page);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);

    await page.getByLabel(/^Name/).fill('Los Leones');
    await expect(page.getByText('los-leones is available')).toBeVisible();
    await page.getByText('Work', { exact: true }).click();
    await expect(page.getByRole('radio', { name: 'A company', exact: true })).toBeChecked();
    await page.getByLabel('Which company?').fill('Leones S.L.');
    await page.getByLabel('How many people work there?').selectOption('FROM_11_TO_50');
    await expect(page.getByRole('list', { name: "You'll start with these values" })).toContainText(
      'Ownership'
    );
    await expect(page.getByLabel('Time zone')).toHaveValue('Europe/Madrid');
    await page.getByRole('button', { name: 'Create organization' }).click();

    await expect(page).toHaveURL('/onboarding/done');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("You're all set, Ada");
    await expect(page.getByText('chocala.cloud/org/los-leones · A company')).toBeVisible();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', 'All set');
    await page.reload();
    await expect(page.getByText('chocala.cloud/org/los-leones')).toBeVisible();
    await page.goto('/onboarding/organization');
    await expect(page).toHaveURL('/onboarding/done');
  });

  test('picks a suggestion when the address is taken', async ({ page }) => {
    await page.goto('/onboarding');
    await signIn(page);
    await giveDetails(page);

    await page.getByLabel(/^Name/).fill('Los Pumas');
    await expect(page.getByText('los-pumas is already taken. Try one of these:')).toBeVisible();
    await page.getByRole('button', { name: 'los-pumas-2' }).click();
    await expect(page.getByText('los-pumas-2 is available')).toBeVisible();
    await page.getByText('Sports and esports', { exact: true }).click();
    await page.getByRole('button', { name: 'Create organization' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText("You're all set, Ada");
    await expect(page.getByText('chocala.cloud/org/los-pumas-2')).toBeVisible();
    await expect(page.getByText('Sports team or club')).toBeVisible();
  });

  test('refuses a reserved address before sending it', async ({ page }) => {
    await page.goto('/onboarding');
    await signIn(page);
    await giveDetails(page);

    await page.getByLabel(/^Name/).fill('Support');

    await expect(page.getByText('support is reserved. Try another address.')).toBeVisible();
    await page.getByRole('button', { name: 'Create organization' }).click();
    await expect(page.getByText('Choose what your group is about')).toBeVisible();
    await expect(page).toHaveURL('/onboarding/organization');
  });

  for (const [where, region] of [
    ['the header', 'banner'],
    ['"Not you?"', 'main'],
  ] as const) {
    test(`signs out from ${where} to the landing and ends the session`, async ({ page }) => {
      await page.route('http://localhost:3000/**', (route) =>
        route.fulfill({ contentType: 'text/html', body: '<h1>Landing</h1>' })
      );
      await page.goto('/onboarding');
      await signIn(page);
      await expect(page).toHaveURL('/onboarding/person');

      await page.getByRole(region).getByRole('button', { name: 'Sign out' }).click();

      await expect(page.getByRole('heading', { name: 'Landing' })).toBeVisible();
      await page.goto('/onboarding');
      await expect(page).toHaveURL('/mock/login?returnTo=%2Fonboarding');
    });
  }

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
