import type { BrowserContext, Page } from '@playwright/test';
import { consentCookie, expect, test } from './fixtures';
import { MOCK_USER } from './mock-user';

// No choice saved up front: these tests are about the banner
test.use({ consent: null });

type ClarityCall = [string, ...unknown[]];

const GRANTED: ClarityCall = ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }];

// The fake tag answers empty, so window.clarity stays the queue Clarity.init left
const clarityCalls = (page: Page): Promise<ClarityCall[]> =>
  page.evaluate(() => {
    const queue = (window as unknown as { clarity?: { q?: ArrayLike<unknown>[] } }).clarity?.q;
    return (queue ?? []).map((args) => Array.from(args) as ClarityCall);
  });

// next dev runs effects twice: what was sent matters, not how often
const distinctCalls = async (page: Page): Promise<ClarityCall[]> => {
  const seen = new Map((await clarityCalls(page)).map((call) => [JSON.stringify(call), call]));
  return [...seen.values()];
};

const storedConsent = async (context: BrowserContext) =>
  (await context.cookies()).find(({ name }) => name === 'avl-consent');

async function signIn(page: Page) {
  await page.goto('/onboarding');
  await page.getByLabel('Email').fill(MOCK_USER.email);
  await page.getByLabel('Password').fill(MOCK_USER.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  // next dev compiles the sign-in and both redirects on first use, for every test at once
  await expect(page).toHaveURL('/onboarding/person', { timeout: 20_000 });
}

test.describe('Clarity in the app', () => {
  test('masks every text of the app, whatever the Clarity dashboard says', async ({ page }) => {
    await page.goto('/mock/login');

    await expect(page.locator('body')).toHaveAttribute('data-clarity-mask', 'True');
  });

  test('asks in the onboarding, before sending Clarity anything', async ({ page }) => {
    await signIn(page);
    const banner = page.getByRole('region', { name: 'Cookie preferences' });

    await expect(banner).toBeVisible();
    await expect(banner.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute(
      'href',
      'http://localhost:3000/en/privacy'
    );
    await expect(page.locator('#clarity-script')).toHaveAttribute(
      'src',
      'https://www.clarity.ms/tag/e2eclarity?ref=npm'
    );
    expect(await clarityCalls(page)).toEqual([]);
  });

  test('takes the choice made on the landing, without asking again', async ({
    page,
    context,
    baseURL,
  }) => {
    // localhost cookies ignore the port: what the landing on :3000 saves, the app on :3002 reads
    await context.addCookies([consentCookie('granted', baseURL ?? '')]);
    await signIn(page);

    await expect.poll(() => distinctCalls(page)).toEqual([GRANTED]);
    await expect(page.getByRole('region', { name: 'Cookie preferences' })).toHaveCount(0);
  });

  test('saves a choice made here where the landing reads it', async ({ page, context }) => {
    await signIn(page);
    await page.getByRole('button', { name: 'Reject' }).click();

    await expect.poll(async () => (await storedConsent(context))?.value).toBeDefined();
    const cookie = await storedConsent(context);
    expect(cookie).toMatchObject({ domain: 'localhost', path: '/', sameSite: 'Lax' });
    expect(JSON.parse(decodeURIComponent(cookie?.value ?? ''))).toMatchObject({
      v: 2,
      choice: 'denied',
    });
  });

  // C8: the banner must never stand between a person and the step's main action
  test('leaves the main action of a step reachable on a phone, with the banner open', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await signIn(page);
    await expect(page.getByRole('region', { name: 'Cookie preferences' })).toBeVisible();

    await page.getByLabel('First name').fill('Ada');
    await page.getByLabel('Phone').fill('612345678');
    await page.getByLabel('Nationality').selectOption('GB');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your organization');
  });

  test('links the policy and the cookie preferences from the foot of each step', async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([consentCookie('denied', baseURL ?? '')]);
    await signIn(page);
    const footer = page.getByRole('contentinfo');

    await expect(footer.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute(
      'href',
      'http://localhost:3000/en/privacy'
    );
    await footer.getByRole('button', { name: 'Cookie preferences' }).click();
    await expect(page.getByRole('region', { name: 'Cookie preferences' })).toBeVisible();
  });
});

test.describe('Clarity in the app, in Spanish', () => {
  test.use({ locale: 'es-CL' });

  test('asks in the language of the app and links the Spanish policy', async ({ page }) => {
    await signIn(page);
    const banner = page.getByRole('region', { name: 'Preferencias de cookies' });

    await expect(banner.getByRole('button', { name: 'Rechazar' })).toBeVisible();
    await expect(banner.getByRole('link', { name: 'Política de privacidad' })).toHaveAttribute(
      'href',
      'http://localhost:3000/privacy'
    );
  });
});
