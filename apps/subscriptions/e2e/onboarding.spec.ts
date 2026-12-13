import { type BrowserContext, expect, type Page, test } from '@playwright/test';
import { buildCookieName } from '@repo/utils';

const SESSION = buildCookieName('session');

const signIn = (context: BrowserContext, baseURL: string | undefined, value: string) =>
  context.addCookies([{ name: SESSION, value, url: baseURL }]);

// The browser calls /api/* itself, so these routes are faked in the page, not in the fake BFF

async function fillDetails(page: Page) {
  await page.getByLabel('First name').fill('Ada');
  await page.getByLabel('Last name').fill('Lovelace');
  await page.getByLabel('Phone').fill('612 34 56 78');
  await page.getByLabel('Nationality').selectOption('GB');
}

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

type SlugAnswer = { status: 'AVAILABLE' | 'RESERVED' } | { status: 'TAKEN'; suggestions: string[] };

async function fakeSlugCheck(page: Page, answers: Record<string, SlugAnswer>) {
  const checked: string[] = [];
  await page.route('**/api/v1/organizations/slugs/*', async (route) => {
    const slug = decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop() ?? '');
    checked.push(slug);
    await route.fulfill({ json: { slug, ...(answers[slug] ?? { status: 'AVAILABLE' }) } });
  });
  return checked;
}

const created = (body: { name: string; slug: string; kind: string }) => ({
  orgId: '01JF8XKQ6R4M3N2P1Q0R9S8T7V',
  category: 'SPORTS',
  kindDetails: {},
  timeZone: 'Europe/Madrid',
  createdByPersonId: 'person-1',
  createdAt: '2026-12-13T18:00:00.000Z',
  ...body,
});

async function fakeCreateOrganization(page: Page, answer: (body: never) => [number, object]) {
  const bodies: unknown[] = [];
  await page.route('**/api/v1/organizations', async (route) => {
    const body = route.request().postDataJSON();
    bodies.push(body);
    const [status, json] = answer(body as never);
    await route.fulfill({ status, json });
  });
  return bodies;
}

async function fillOrganization(page: Page, name = 'Los Pumas') {
  await page.getByLabel(/^Name/).fill(name);
  await page.getByText('Sports and esports', { exact: true }).click();
  await page.getByLabel('Which sport?').fill('Rugby');
}

const ORGANIZATION_HEADING = 'Your organization';

test.describe('Onboarding steps', () => {
  for (const [from, session, to] of [
    ['/', 'unlinked', '/onboarding/person'],
    ['/onboarding', 'unlinked', '/onboarding/person'],
    ['/onboarding', 'linked', '/onboarding/organization'],
    ['/onboarding/person', 'linked', '/onboarding/organization'],
    ['/onboarding/organization', 'unlinked', '/onboarding/person'],
    ['/onboarding/done', 'unlinked', '/onboarding/person'],
    ['/', 'organized', '/onboarding/done'],
    ['/onboarding', 'organized', '/onboarding/done'],
    ['/onboarding/person', 'organized', '/onboarding/done'],
    ['/onboarding/organization', 'organized', '/onboarding/done'],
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
  test('shows the email of the identity, read-only, and asks for the phone, from Spain first', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'unlinked');
    await page.goto('/onboarding/person');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your details');
    await expect(page.getByText('Step 1 of 2')).toBeVisible();
    await expect(page.getByLabel('Email')).toHaveValue('ada@example.com');
    await expect(page.getByLabel('Email')).not.toBeEditable();
    await expect(page.getByLabel('Phone')).toBeVisible();
    await expect(page.getByLabel('Country code')).toHaveValue('ES');
    await expect(page.getByLabel('Country code').locator('option:checked')).toHaveText('ES +34');
    await expect(page.getByText('Not you?')).toBeVisible();
  });

  test('leaves the email to the user when the identity cannot be read', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'orphan');
    await page.goto('/onboarding/person');

    await expect(page.getByLabel('Email')).toHaveValue('');
    await expect(page.getByLabel('Email')).toBeEditable();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  test('checks the details before sending them', async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, 'unlinked');
    const bodies = await fakeCreatePerson(page, 201);
    await page.goto('/onboarding/person');

    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Enter your first name')).toBeVisible();
    await expect(page.getByText('Enter your phone number')).toBeVisible();
    await expect(page.getByText('Choose your nationality')).toBeVisible();

    await fillDetails(page);
    await page.getByLabel('First name').fill('Ada_2');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(
      page.getByText('Use letters, with spaces, hyphens, apostrophes or dots between them')
    ).toBeVisible();
    await expect(page.getByLabel('First name')).toHaveAttribute('maxlength', '50');
    expect(bodies).toHaveLength(0);
  });

  test('creates the person, with the phone, and goes to the organization step at once', async ({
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
    await page.getByLabel('Country code').selectOption('CL');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);
    expect(bodies).toEqual([
      {
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        nationality: 'GB',
        locale: 'en',
        phones: [{ prefix: '+56', number: '612345678', type: 'MOBILE' }],
      },
    ]);
    expect(authCalls).toHaveLength(0);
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
    await page.goto('/onboarding/person');

    await fillDetails(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByText('Something went wrong')).toBeVisible();
    await expect(page).toHaveURL('/onboarding/person');
  });
});

test.describe('Organization step', () => {
  test.use({ timezoneId: 'Europe/Madrid' });

  test('shows the form with the whole catalogue, the free plan and the browser zone', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    await page.goto('/onboarding/organization');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);
    await expect(page.getByText('Step 2 of 2')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back' })).toHaveCount(0);
    for (const category of ['Work', 'Sports and esports', 'Education', 'Community and personal']) {
      await expect(page.getByText(category, { exact: true })).toBeVisible();
    }
    await expect(
      page.getByText('Free for up to 5 people, with 10 chócalas per person each month.')
    ).toBeVisible();
    await expect(page.getByLabel('Time zone')).toHaveValue('Europe/Madrid');
    await expect(page.getByLabel('Industry')).toHaveCount(0);
    await expect(page.getByLabel('VAT number')).toHaveCount(0);
  });

  test('proposes the address from the name and checks it as the person types', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    const checked = await fakeSlugCheck(page, {});
    await page.goto('/onboarding/organization');

    await page.getByLabel(/^Name/).fill('Los Pumas Rugby');

    await expect(page.getByLabel('Web address')).toHaveValue('los-pumas-rugby');
    await expect(page.getByText('los-pumas-rugby is available')).toBeVisible();
    expect(checked).toEqual(['los-pumas-rugby']);

    await page.getByLabel('Web address').fill('Bad--Slug');
    await expect(page.getByText('Use 3 to 39 lower-case letters')).toBeVisible();
    expect(checked).toEqual(['los-pumas-rugby']);
  });

  test('preselects the first kind of a category and shows its starting values', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    await page.goto('/onboarding/organization');

    await page.getByText('Sports and esports', { exact: true }).click();

    await expect(page.getByRole('radio', { name: 'Sports team or club' })).toBeChecked();
    await expect(page.getByLabel('Which sport?')).toBeVisible();
    const values = page.getByRole('list', { name: "You'll start with these values" });
    await expect(values.getByRole('listitem')).toHaveText([
      'Effort',
      'Team play',
      'Good comms',
      'Leadership',
      'Clutch moment',
    ]);
    await expect(page.getByText('The free plan has room for 5.')).toBeVisible();

    await page.getByText('Esports team', { exact: true }).click();
    await expect(page.getByLabel('Which game?')).toBeVisible();
    await expect(page.getByLabel('Which sport?')).toHaveCount(0);
  });

  test('creates the organization and shows it as set up, with no way out of /onboarding', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    await fakeSlugCheck(page, {});
    const bodies = await fakeCreateOrganization(page, (body: { name: string; slug: string }) => [
      201,
      created({ ...body, kind: 'SPORTS_TEAM' }),
    ]);
    await page.goto('/onboarding/organization');

    await fillOrganization(page);
    await expect(page.getByText('los-pumas is available')).toBeVisible();
    await page.getByRole('button', { name: 'Create organization' }).click();

    // The fake BFF still lists no organization: the screen shows what the creation answered
    await expect(page).toHaveURL('/onboarding/done');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("You're all set, Ada");
    await expect(page.getByText('Los Pumas is ready for its first chócala.')).toBeVisible();
    await expect(page.getByText('chocala.cloud/org/los-pumas · Sports team or club')).toBeVisible();
    await expect(page.getByText('Chócala is still under construction')).toBeVisible();
    expect(bodies).toEqual([
      {
        name: 'Los Pumas',
        slug: 'los-pumas',
        kind: 'SPORTS_TEAM',
        kindDetails: { sport: 'Rugby' },
        timeZone: 'Europe/Madrid',
      },
    ]);
    await expect(page.locator('main a')).toHaveCount(0);
    await expect(page.locator('a[href*="/org/"]')).toHaveCount(0);
  });

  test('offers the suggestions of a taken address, and creates with the one picked', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    const checked = await fakeSlugCheck(page, {
      'los-pumas': { status: 'TAKEN', suggestions: ['los-pumas-2', 'los-pumas-3'] },
    });
    const bodies = await fakeCreateOrganization(page, (body: { name: string; slug: string }) => [
      201,
      created({ ...body, kind: 'SPORTS_TEAM' }),
    ]);
    await page.goto('/onboarding/organization');

    await fillOrganization(page);
    await expect(page.getByText('los-pumas is already taken. Try one of these:')).toBeVisible();
    await page.getByRole('button', { name: 'Create organization' }).click();
    expect(bodies).toHaveLength(0);

    await page.getByRole('button', { name: 'los-pumas-3' }).click();
    await expect(page.getByLabel('Web address')).toHaveValue('los-pumas-3');
    await expect(page.getByText('los-pumas-3 is available')).toBeVisible();
    await page.getByRole('button', { name: 'Create organization' }).click();

    await expect(page.getByText('chocala.cloud/org/los-pumas-3')).toBeVisible();
    expect(checked).toEqual(['los-pumas', 'los-pumas-3']);
    expect(bodies).toEqual([expect.objectContaining({ slug: 'los-pumas-3' })]);
  });

  test('shows the suggestions when the address was taken meanwhile', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    await fakeSlugCheck(page, {});
    await fakeCreateOrganization(page, () => [
      409,
      { code: 'slug_taken', message: 'taken', suggestions: ['los-pumas-2'] },
    ]);
    await page.goto('/onboarding/organization');

    await fillOrganization(page);
    await page.getByRole('button', { name: 'Create organization' }).click();

    await expect(page.getByText('los-pumas is already taken. Try one of these:')).toBeVisible();
    await expect(page.getByRole('button', { name: 'los-pumas-2' })).toBeVisible();
    await expect(page).toHaveURL('/onboarding/organization');
  });

  test('explains that the free plan holds one organization, with nowhere to go', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    await fakeSlugCheck(page, {});
    await fakeCreateOrganization(page, () => [
      403,
      { code: 'organization_limit_reached', message: 'limit' },
    ]);
    await page.goto('/onboarding/organization');

    await fillOrganization(page);
    await page.getByRole('button', { name: 'Create organization' }).click();

    await expect(page.getByText('Your free plan includes one organization')).toBeVisible();
    await expect(page.locator('main').getByRole('button')).toHaveCount(0);
    await expect(page.locator('main a')).toHaveCount(0);
  });

  test('sends a person the API does not know back to the person step', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    await fakeSlugCheck(page, {});
    await page.route('**/api/v1/organizations', async (route) => {
      await signIn(context, baseURL, 'unlinked');
      await route.fulfill({ status: 403, json: { code: 'person_not_found', message: 'none' } });
    });
    await page.goto('/onboarding/organization');

    await fillOrganization(page);
    await page.getByRole('button', { name: 'Create organization' }).click();

    await expect(page).toHaveURL('/onboarding/person');
  });

  test('checks the name and the answers before sending them', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    await fakeSlugCheck(page, {});
    const bodies = await fakeCreateOrganization(page, () => [201, {}]);
    await page.goto('/onboarding/organization');

    await fillOrganization(page, 'Los Pumas??/');
    await page.getByLabel('Which sport?').fill('R');
    await page.getByRole('button', { name: 'Create organization' }).click();

    await expect(
      page.getByText("Use letters and numbers, with spaces and . , & ' - ( ) between them.")
    ).toBeVisible();
    await expect(page.getByText('Use at least 2 characters.')).toBeVisible();
    await expect(page.getByLabel(/^Name/)).toHaveAttribute('maxlength', '60');

    await page.getByLabel('Which sport?').fill('Rugby');
    await expect(page.getByText('Use at least 2 characters.')).toHaveCount(0);
    expect(bodies).toHaveLength(0);
  });

  test('stays with an error when the API refuses the body', async ({ page, context, baseURL }) => {
    await signIn(context, baseURL, 'linked');
    await fakeSlugCheck(page, {});
    await fakeCreateOrganization(page, () => [
      400,
      { code: 'invalid_request_body', message: 'invalid request body' },
    ]);
    await page.goto('/onboarding/organization');

    await fillOrganization(page);
    await page.getByRole('button', { name: 'Create organization' }).click();

    await expect(page.getByText("We couldn't create your organization")).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create organization' })).toBeEnabled();
  });
});

test.describe('Done screen', () => {
  test('shows the organization of a person who signs in again, all set and with no way out', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'organized');
    await page.goto('/');

    await expect(page).toHaveURL('/onboarding/done');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("You're all set, Ada");
    await expect(page.getByText('Los Pinos Pádel is ready for its first chócala.')).toBeVisible();
    await expect(
      page.getByText('chocala.cloud/org/los-pinos-padel · Sports team or club')
    ).toBeVisible();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', 'All set');
    await expect(page.locator('main a')).toHaveCount(0);

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("You're all set, Ada");
  });

  test('sends a person with no organization, and nothing just created, to the organization step', async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL, 'linked');
    await page.goto('/onboarding/done');

    await expect(page).toHaveURL('/onboarding/organization');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ORGANIZATION_HEADING);
  });
});
