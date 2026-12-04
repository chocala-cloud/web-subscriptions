import { type BrowserContext, expect, type Page, test } from '@playwright/test';
import { buildCookieName } from '@repo/utils';

const SESSION = buildCookieName('session');

const signIn = (context: BrowserContext, baseURL: string | undefined, value: string) =>
  context.addCookies([{ name: SESSION, value, url: baseURL }]);

async function fillDetails(page: Page) {
  await page.getByLabel('First name').fill('Ada');
  await page.getByLabel('Last name').fill('Lovelace');
  await page.getByLabel('Nationality').selectOption('GB');
}

// The browser calls /api/* itself, so this route is faked in the page, not in the fake BFF
async function fakeCreatePerson(
  page: Page,
  status: number,
  context?: BrowserContext,
  baseURL?: string
) {
  const bodies: unknown[] = [];
  await page.route('**/api/v1/people', async (route) => {
    bodies.push(route.request().postDataJSON());
    if (status === 201 && context) {
      // The fake BFF keeps no state: from now on this browser holds a session whose person exists
      await signIn(context, baseURL, 'linked');
    }
    await route.fulfill({ status, json: {} });
  });
  return bodies;
}

const ORGANIZATION_HEADING = 'Your organization';

test.describe('Onboarding steps', () => {
  for (const [from, session, to] of [
    ['/', 'unlinked', '/onboarding/person'],
    ['/onboarding', 'unlinked', '/onboarding/person'],
    ['/onboarding', 'linked', '/onboarding/organization'],
    ['/onboarding/person', 'linked', '/onboarding/organization'],
    ['/onboarding/organization', 'unlinked', '/onboarding/person'],
  ] as const) {
    test(`sends the ${session} session from ${from} to ${to}`, async ({ request }) => {
      const response = await request.get(from, {
        headers: { cookie: `${SESSION}=${session}` },
        maxRedirects: 0,
      });

      expect(response.status()).toBe(307);
      expect(response.headers().location).toBe(to);
    });
  }

  test('sends a session the BFF no longer knows to the login, back to the step', async ({
    request,
  }) => {
    const response = await request.get('/onboarding/organization', {
      headers: { cookie: `${SESSION}=revoked` },
      maxRedirects: 0,
    });

    expect(response.headers().location).toBe(
      '/api/auth/login?returnTo=%2Fonboarding%2Forganization'
    );
  });
});

test.describe('Person step', () => {
  test('prefills the email of the identity and asks for no phone', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    await page.goto('/onboarding/person');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your details');
    await expect(page.getByText('Step 1 of 2')).toBeVisible();
    await expect(page.getByLabel('Email')).toHaveValue('ada@example.com');
    await expect(page.getByLabel('Phone')).toHaveCount(0);
  });

  test('leaves the email to the user when the identity cannot be read', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'orphan');
    await page.goto('/onboarding/person');

    await expect(page.getByLabel('Email')).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  test('checks the details before sending them', async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, 'unlinked');
    const bodies = await fakeCreatePerson(page, 201);
    await page.goto('/onboarding/person');

    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Enter your first name')).toBeVisible();
    await expect(page.getByText('Choose your nationality')).toBeVisible();
    expect(bodies).toHaveLength(0);
  });

  test('creates the person and goes to the organization step at once', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    const bodies = await fakeCreatePerson(page, 201, context, baseURL);
    const authCalls: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/api/auth/')) {
        authCalls.push(request.url());
      }
    });
    await page.goto('/onboarding/person');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);
    expect(bodies).toEqual([
      {
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        nationality: 'GB',
        locale: 'en',
      },
    ]);
    expect(authCalls).toHaveLength(0);
    await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0);
  });

  test('stays with an error when the BFF rejects the details', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    await fakeCreatePerson(page, 400);
    await page.goto('/onboarding/person');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText("We couldn't save your details")).toBeVisible();
    await expect(page).toHaveURL('/onboarding/person');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  test('sends a session the authorizer refuses to the login', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    await fakeCreatePerson(page, 401);
    await page.route('**/api/auth/login?*', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<h1>Login</h1>' })
    );
    await page.goto('/onboarding/person');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page).toHaveURL('/api/auth/login?returnTo=%2Fonboarding');
  });

  test('reads a forbidden creation as a failure, not as a lost session', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    await fakeCreatePerson(page, 403);
    const sessionChecks: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/api/auth/session')) {
        sessionChecks.push(request.url());
      }
    });
    await page.goto('/onboarding/person');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Something went wrong')).toBeVisible();
    await expect(page).toHaveURL('/onboarding/person');
    expect(sessionChecks).toHaveLength(0);
  });
});

test.describe('Organization step', () => {
  test('shows the organization form, whose button does nothing yet', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    const apiCalls: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/api/')) {
        apiCalls.push(request.url());
      }
    });
    await page.goto('/onboarding/organization');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);
    await expect(page.getByText('Step 2 of 2')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back' })).toHaveCount(0);

    await page.getByRole('button', { name: 'Create organization' }).click();

    await expect(page).toHaveURL('/onboarding/organization');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);
    expect(apiCalls).toHaveLength(0);
  });
});
