import type { PersonDetails } from '@repo/core/onboarding';
import { ConfigurationError } from '@repo/utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMockPerson } from '@/adapter/outbound/mock/onboarding/mock-person-actions';
import { MOCK_SESSION_COOKIE } from '@/adapter/outbound/mock/session/mock-session';
import { getMockStore } from '@/adapter/outbound/mock/store/mock-store';
import { seedMockUser } from '@/adapter/outbound/mock/store/seed';
import { cookieJar, resetMockWorld, testEnv } from '../fakes';

vi.mock('@/config/env', async () => ({ env: (await import('../fakes')).testEnv }));
vi.mock('next/headers', async () => ({
  cookies: async () => (await import('../fakes')).cookieJar,
}));

const details: PersonDetails = {
  firstName: ' Ada ',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  nationality: 'GB',
  locale: 'es',
};

function signIn(): string {
  const sessionId = getMockStore().open(seedMockUser({ email: details.email, hasPerson: false }));
  cookieJar.values.set(MOCK_SESSION_COOKIE, sessionId);
  return sessionId;
}

beforeEach(resetMockWorld);

describe('createMockPerson', () => {
  it('creates the person of the signed-in user, trimmed as the core would store it', async () => {
    const sessionId = signIn();

    await expect(createMockPerson(details)).resolves.toBe('created');
    expect(getMockStore().find(sessionId)?.person).toEqual({ ...details, firstName: 'Ada' });
  });

  it.each([
    ['an empty first name', { ...details, firstName: '  ' }],
    ['an email that is not one', { ...details, email: 'ada' }],
    ['an unknown country', { ...details, nationality: 'XX' }],
    ['a language that is not a BCP 47 tag', { ...details, locale: 'spanish' }],
    ['a phone number with spaces', { ...details, phone: { prefix: '+34', number: '612 345' } }],
    ['a phone prefix without its plus', { ...details, phone: { prefix: '34', number: '612345' } }],
  ])('rejects %s and stores nothing', async (_case, invalid) => {
    const sessionId = signIn();

    await expect(createMockPerson(invalid as PersonDetails)).resolves.toBe('rejected');
    expect(getMockStore().find(sessionId)?.person).toBeNull();
  });

  it('keeps the phone with the person', async () => {
    const sessionId = signIn();
    const phone = { prefix: '+34', number: '612345678' };

    await expect(createMockPerson({ ...details, phone })).resolves.toBe('created');
    expect(getMockStore().find(sessionId)?.person?.phone).toEqual(phone);
  });

  it('reads no session cookie as unauthenticated', async () => {
    await expect(createMockPerson(details)).resolves.toBe('unauthenticated');
  });

  it('reads a session the store lost as unauthenticated', async () => {
    cookieJar.values.set(MOCK_SESSION_COOKIE, 'from-before-the-restart');

    await expect(createMockPerson(details)).resolves.toBe('unauthenticated');
  });

  it('answers nothing when mock mode is off', async () => {
    testEnv.NEXT_PUBLIC_MOCK_MODE = false;
    signIn();

    await expect(createMockPerson(details)).rejects.toBeInstanceOf(ConfigurationError);
  });
});
