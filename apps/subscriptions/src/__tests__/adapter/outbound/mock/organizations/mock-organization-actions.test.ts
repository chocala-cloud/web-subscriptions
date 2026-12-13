import type { OrganizationDraft } from '@repo/core/organizations';
import { ConfigurationError } from '@repo/utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  checkMockSlug,
  createMockOrganization,
} from '@/adapter/outbound/mock/organizations/mock-organization-actions';
import { MOCK_SESSION_COOKIE } from '@/adapter/outbound/mock/session/mock-session';
import { getMockStore } from '@/adapter/outbound/mock/store/mock-store';
import { seedMockUser } from '@/adapter/outbound/mock/store/seed';
import { cookieJar, resetMockWorld, testEnv } from '../fakes';

vi.mock('@/config/env', async () => ({ env: (await import('../fakes')).testEnv }));
vi.mock('next/headers', async () => ({
  cookies: async () => (await import('../fakes')).cookieJar,
}));

const draft: OrganizationDraft = {
  name: 'Los Leones',
  slug: 'los-leones',
  kind: 'SPORTS_TEAM',
  kindDetails: { sport: 'Rugby' },
  timeZone: 'Europe/Madrid',
};

function signIn(hasPerson = true): string {
  const sessionId = getMockStore().open(seedMockUser({ email: 'ada@example.com', hasPerson }));
  cookieJar.values.set(MOCK_SESSION_COOKIE, sessionId);
  return sessionId;
}

beforeEach(resetMockWorld);

describe('checkMockSlug', () => {
  it.each([
    ['los-leones', { status: 'available' }],
    ['admin', { status: 'reserved' }],
    ['acme', { status: 'taken', suggestions: ['acme-2', 'acme-3', 'acme-4'] }],
    ['Acme', { status: 'invalid' }],
  ])('answers %s like the API would', async (slug, result) => {
    signIn();

    await expect(checkMockSlug(slug)).resolves.toEqual(result);
  });

  it('counts the slugs of the user own organizations as taken', async () => {
    signIn();
    await createMockOrganization(draft);

    await expect(checkMockSlug('los-leones')).resolves.toMatchObject({ status: 'taken' });
  });

  it('cannot tell without a session', async () => {
    await expect(checkMockSlug('los-leones')).resolves.toEqual({ status: 'unknown' });
  });

  it('answers nothing when mock mode is off', async () => {
    testEnv.NEXT_PUBLIC_MOCK_MODE = false;

    await expect(checkMockSlug('los-leones')).rejects.toBeInstanceOf(ConfigurationError);
  });
});

describe('createMockOrganization', () => {
  it('creates the organization, with the category of its kind, in the user session', async () => {
    const sessionId = signIn();
    const organization = {
      ...draft,
      orgId: 'mock-org-los-leones',
      category: 'SPORTS',
    };

    await expect(createMockOrganization(draft)).resolves.toEqual({
      status: 'created',
      organization,
    });
    expect(getMockStore().find(sessionId)?.organizations).toEqual([organization]);
  });

  it('answers the same organization when the same slug comes again', async () => {
    signIn();
    const first = await createMockOrganization(draft);

    await expect(createMockOrganization({ ...draft, name: 'Otro' })).resolves.toEqual(first);
  });

  it('refuses a second organization on the free plan', async () => {
    signIn();
    await createMockOrganization(draft);

    await expect(createMockOrganization({ ...draft, slug: 'los-tigres' })).resolves.toEqual({
      status: 'limit-reached',
    });
  });

  it('offers suggestions for a taken slug', async () => {
    signIn();

    await expect(createMockOrganization({ ...draft, slug: 'los-pumas' })).resolves.toEqual({
      status: 'slug-taken',
      suggestions: ['los-pumas-2', 'los-pumas-3', 'los-pumas-4'],
    });
  });

  it.each([
    ['an empty name', { ...draft, name: ' ' }, 'rejected'],
    ['an unknown kind', { ...draft, kind: 'ROBOTS' }, 'rejected'],
    ['a detail of another kind', { ...draft, kindDetails: { game: 'Chess' } }, 'rejected'],
    ['a blank detail', { ...draft, kindDetails: { sport: ' ' } }, 'rejected'],
    ['a detail too long', { ...draft, kindDetails: { sport: 'x'.repeat(61) } }, 'rejected'],
    [
      'a size it does not offer',
      { ...draft, kind: 'COMPANY', kindDetails: { size: 'HUGE' } },
      'rejected',
    ],
    ['a time zone that is none', { ...draft, timeZone: 'Mars/Olympus' }, 'rejected'],
    ['a slug that breaks the rules', { ...draft, slug: 'Los Leones' }, 'slug-invalid'],
    ['a reserved slug', { ...draft, slug: 'support' }, 'slug-reserved'],
  ])('answers %s like the API would', async (_case, invalid, status) => {
    const sessionId = signIn();

    await expect(createMockOrganization(invalid)).resolves.toEqual({ status });
    expect(getMockStore().find(sessionId)?.organizations).toEqual([]);
  });

  it('accepts a company with its size', async () => {
    signIn();

    await expect(
      createMockOrganization({
        ...draft,
        kind: 'COMPANY',
        kindDetails: { company: 'Acme S.L.', size: 'FROM_11_TO_50' },
      })
    ).resolves.toMatchObject({ status: 'created', organization: { category: 'WORK' } });
  });

  it('sends a user without a person back to the person step', async () => {
    signIn(false);

    await expect(createMockOrganization(draft)).resolves.toEqual({ status: 'person-missing' });
  });

  it('reads no session as unauthenticated', async () => {
    await expect(createMockOrganization(draft)).resolves.toEqual({ status: 'unauthenticated' });
  });

  it('answers nothing when mock mode is off', async () => {
    testEnv.NEXT_PUBLIC_MOCK_MODE = false;

    await expect(createMockOrganization(draft)).rejects.toBeInstanceOf(ConfigurationError);
  });
});
