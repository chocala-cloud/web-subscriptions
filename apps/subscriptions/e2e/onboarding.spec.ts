import { type BrowserContext, expect, type Page, test } from '@playwright/test';
import { PERSON_LINK_BACKOFF_MS } from '@repo/core/session';
import { buildCookieName } from '@repo/utils';

const SESSION = buildCookieName('session');
const ATTEMPTS = PERSON_LINK_BACKOFF_MS.length + 1;
const BACKOFF_TOTAL_MS = PERSON_LINK_BACKOFF_MS.reduce((total, ms) => total + ms, 0);

const sessionBody = (personId: string | null) => ({
  identityId: 'identity-2',
  personId,
  expiresAt: '2099-01-01T00:00:00.000Z',
});

type RefreshAnswer = 'linked' | 'unlinked' | 'unauthenticated';

const signIn = (context: BrowserContext, baseURL: string | undefined, value: string) =>
  context.addCookies([{ name: SESSION, value, url: baseURL }]);

async function fillDetails(page: Page) {
  await page.getByLabel('First name').fill('Ada');
  await page.getByLabel('Last name').fill('Lovelace');
  await page.getByLabel('Nationality').selectOption('GB');
}

// The browser calls /api/* itself, so these routes are faked in the page, not in the fake BFF
async function fakeCreatePerson(page: Page, status: number) {
  const bodies: unknown[] = [];
  await page.route('**/api/v1/people', async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ status, json: {} });
  });
  return bodies;
}

async function fakeRefresh(
  page: Page,
  context: BrowserContext,
  baseURL: string | undefined,
  answers: RefreshAnswer[]
) {
  const stats = { calls: 0, inFlight: 0, maxInFlight: 0, answers };
  await page.route('**/api/auth/refresh', async (route) => {
    stats.calls++;
    stats.inFlight++;
    stats.maxInFlight = Math.max(stats.maxInFlight, stats.inFlight);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const answer = stats.answers.shift() ?? 'unlinked';
    stats.inFlight--;
    if (answer === 'unauthenticated') {
      await route.fulfill({ status: 401 });
      return;
    }
    if (answer === 'linked') {
      // The real refresh rotates the cookie to a session that carries the person
      await signIn(context, baseURL, 'linked');
    }
    await route.fulfill({ json: sessionBody(answer === 'linked' ? 'person-2' : null) });
  });
  return stats;
}

const HOME_HEADING = 'My subscription';

test.describe('Onboarding', () => {
  test('sends a session without a person from home to the onboarding', async ({ request }) => {
    const response = await request.get('/', {
      headers: { cookie: `${SESSION}=unlinked` },
      maxRedirects: 0,
    });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe('/onboarding');
  });

  test('sends a person who already has one home', async ({ request }) => {
    const response = await request.get('/onboarding', {
      headers: { cookie: `${SESSION}=linked` },
      maxRedirects: 0,
    });

    expect(response.headers().location).toBe('/');
  });

  test('prefills the email of the identity', async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, 'unlinked');
    await page.goto('/onboarding');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your details');
    await expect(page.getByLabel('Email')).toHaveValue('ada@example.com');
  });

  test('leaves the email to the user when the identity cannot be read', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'orphan');
    await page.goto('/onboarding');

    await expect(page.getByLabel('Email')).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  test('checks the details before sending them', async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, 'unlinked');
    const bodies = await fakeCreatePerson(page, 201);
    await page.goto('/onboarding');

    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Enter your first name')).toBeVisible();
    await expect(page.getByText('Choose your nationality')).toBeVisible();
    expect(bodies).toHaveLength(0);
  });

  test('creates the person and waits for the link before going home', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    const bodies = await fakeCreatePerson(page, 201);
    const refresh = await fakeRefresh(page, context, baseURL, ['unlinked', 'linked']);
    await page.goto('/onboarding');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(HOME_HEADING);
    expect(bodies).toEqual([
      { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com', nationality: 'GB' },
    ]);
    expect(refresh.calls).toBe(2);
  });

  test('waits for the link of a person that already exists', async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, 'unlinked');
    await fakeCreatePerson(page, 409);
    await fakeRefresh(page, context, baseURL, ['linked']);
    await page.goto('/onboarding');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(HOME_HEADING);
  });

  test('stops with an error after the last attempt and retries the link on demand', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    const bodies = await fakeCreatePerson(page, 201);
    const refresh = await fakeRefresh(page, context, baseURL, Array(ATTEMPTS).fill('unlinked'));
    await page.goto('/onboarding');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();
    const retry = page.getByRole('button', { name: 'Try again' });
    await expect(retry).toBeVisible({ timeout: BACKOFF_TOTAL_MS + 10_000 });

    expect(refresh.calls).toBe(ATTEMPTS);
    expect(refresh.maxInFlight).toBe(1);

    refresh.answers.push('linked');
    await retry.click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(HOME_HEADING);
    expect(refresh.calls).toBe(ATTEMPTS + 1);
    expect(bodies).toHaveLength(1);
  });

  test('stays with an error when the BFF rejects the details', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    await fakeCreatePerson(page, 400);
    await page.goto('/onboarding');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText("We couldn't save your details")).toBeVisible();
    await expect(page).toHaveURL('/onboarding');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  test('sends a session the authorizer refuses to the login', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    await fakeCreatePerson(page, 403);
    await page.route('**/api/auth/session', (route) => route.fulfill({ status: 401 }));
    await page.route('**/api/auth/login?*', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Login</h1>' })
    );
    await page.goto('/onboarding');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page).toHaveURL('/api/auth/login?returnTo=%2Fonboarding');
  });

  test('sends a session lost while linking to the login', async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, 'unlinked');
    await fakeCreatePerson(page, 201);
    await fakeRefresh(page, context, baseURL, ['unauthenticated']);
    await page.route('**/api/auth/login?*', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Login</h1>' })
    );
    await page.goto('/onboarding');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page).toHaveURL('/api/auth/login?returnTo=%2Fonboarding');
  });
});
