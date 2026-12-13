import { type BrowserContext, expect, type Page, test } from '@playwright/test';

// The project id of the clarity build (build:clarity)
const PROJECT_ID = 'e2eclarity';

const BANNERS = [
  {
    path: '/',
    label: 'Preferencias de cookies',
    accept: 'Aceptar',
    reject: 'Rechazar',
    privacy: '/privacy',
    signIn: 'Iniciar sesión',
  },
  {
    path: '/en',
    label: 'Cookie preferences',
    accept: 'Accept',
    reject: 'Reject',
    privacy: '/en/privacy',
    signIn: 'Sign in',
  },
] as const;

type ClarityCall = [string, ...unknown[]];

const DENIED: ClarityCall = ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }];
const GRANTED: ClarityCall = ['consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }];

// Nothing reaches Microsoft: the tag answers empty, so window.clarity stays the queue Clarity.init left
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/www\.clarity\.ms\//, (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' })
  );
});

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

const consentCookie = async (context: BrowserContext) =>
  (await context.cookies()).find(({ name }) => name === 'avl-consent');

const storedChoice = async (page: Page) => {
  const cookie = await consentCookie(page.context());
  return cookie ? JSON.parse(decodeURIComponent(cookie.value)).choice : null;
};

const NINE_MONTHS_IN_SECONDS = 270 * 24 * 60 * 60;

for (const banner of BANNERS) {
  test.describe(`Consent banner on ${banner.path}`, () => {
    test('asks on the first visit, in the language of the page, with equal choices', async ({
      page,
    }) => {
      await page.goto(banner.path);
      const region = page.getByRole('region', { name: banner.label });

      await expect(region).toBeVisible();
      await expect(region.getByRole('link')).toHaveAttribute('href', banner.privacy);
      const accept = await region.getByRole('button', { name: banner.accept }).boundingBox();
      const reject = await region.getByRole('button', { name: banner.reject }).boundingBox();
      expect(accept?.height).toBe(reject?.height);
    });

    test('leaves Sign in in sight on a phone, with the banner open', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(banner.path);
      const region = page.getByRole('region', { name: banner.label });
      await expect(region).toBeVisible();

      const regionBox = await region.boundingBox();
      const signIn = await page.getByRole('link', { name: banner.signIn }).boundingBox();
      expect((signIn?.y ?? Infinity) + (signIn?.height ?? 0)).toBeLessThanOrEqual(
        regionBox?.y ?? 0
      );
    });
  });
}

test.describe('Consent', () => {
  test('starts Clarity cookieless and only then asks', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('#clarity-script')).toHaveAttribute(
      'src',
      `https://www.clarity.ms/tag/${PROJECT_ID}?ref=npm`
    );
    await expect(page.getByRole('region', { name: 'Preferencias de cookies' })).toBeVisible();
    expect(await clarityCalls(page)).toEqual([]);
  });

  test('remembers a rejection and tells Clarity on every visit', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Rechazar' }).click();

    await expect(page.getByRole('region', { name: 'Preferencias de cookies' })).toHaveCount(0);
    await expect.poll(() => storedChoice(page)).toBe('denied');
    await expect.poll(() => clarityCalls(page)).toEqual([DENIED]);

    await page.goto('/en');
    await expect.poll(() => distinctCalls(page)).toEqual([DENIED]);
    await expect(page.locator('#clarity-script')).toHaveCount(1);
    await expect(page.getByRole('region', { name: 'Cookie preferences' })).toHaveCount(0);
  });

  test('grants analytics storage only, never ad storage', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('button', { name: 'Accept' }).click();

    await expect.poll(() => storedChoice(page)).toBe('granted');
    await expect.poll(() => clarityCalls(page)).toEqual([GRANTED]);
  });

  test('lets the visitor change their mind from the footer', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Aceptar' }).click();
    await page
      .getByRole('contentinfo')
      .getByRole('button', { name: 'Preferencias de cookies' })
      .click();
    await page.getByRole('button', { name: 'Rechazar' }).click();

    await expect.poll(() => storedChoice(page)).toBe('denied');
    await expect.poll(() => clarityCalls(page)).toEqual([GRANTED, DENIED]);
  });

  test('keeps the choice for 270 days in a cookie the app on another port can read', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    const clickedAt = Date.now() / 1000;
    await page.getByRole('button', { name: 'Rechazar' }).click();
    await expect.poll(() => storedChoice(page)).toBe('denied');

    const cookie = await consentCookie(context);
    // Host-only locally: localhost cookies ignore the port, so the app on :3002 sees it too
    expect(cookie).toMatchObject({
      domain: 'localhost',
      path: '/',
      sameSite: 'Lax',
      httpOnly: false,
      secure: false,
    });
    expect(Math.abs((cookie?.expires ?? 0) - clickedAt - NINE_MONTHS_IN_SECONDS)).toBeLessThan(60);
  });

  test('takes Global Privacy Control as a rejection and does not ask (D6)', async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'globalPrivacyControl', { value: true })
    );
    await page.goto('/');

    await expect.poll(() => distinctCalls(page)).toEqual([DENIED]);
    await expect(page.getByRole('region', { name: 'Preferencias de cookies' })).toHaveCount(0);
    expect(await storedChoice(page)).toBeNull();
  });

  test('asks on the privacy policy too, which links to itself', async ({ page }) => {
    await page.goto('/en/privacy');

    await expect(page.getByRole('region', { name: 'Cookie preferences' })).toBeVisible();
  });
});
