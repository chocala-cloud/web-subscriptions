import { ConfigurationError } from '@repo/utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { signInMock, signOutMock } from '@/adapter/inbound/mock/mock-auth-actions';
import { SIGN_IN_MOCK_IDLE } from '@/adapter/inbound/mock/sign-in-mock-state';
import { MOCK_SESSION_COOKIE } from '@/adapter/outbound/mock/session/mock-session';
import { getMockStore } from '@/adapter/outbound/mock/store/mock-store';
import {
  cookieJar,
  Redirected,
  redirect,
  resetMockWorld,
  testEnv,
} from '../../outbound/mock/fakes';

vi.mock('@/config/env', async () => ({
  env: (await import('../../outbound/mock/fakes')).testEnv,
}));
vi.mock('next/headers', async () => ({
  cookies: async () => (await import('../../outbound/mock/fakes')).cookieJar,
}));
vi.mock('next/navigation', async () => ({
  redirect: (await import('../../outbound/mock/fakes')).redirect,
}));

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    data.set(name, value);
  }
  return data;
};

const credentials = { email: 'ada@example.com', password: 'secret' };

beforeEach(resetMockWorld);

describe('signInMock', () => {
  it.each([
    ['a wrong password', { ...credentials, password: 'guess' }],
    ['another email', { ...credentials, email: 'grace@example.com' }],
    ['no fields at all', {}],
  ])('refuses %s and signs nobody in', async (_case, fields) => {
    await expect(signInMock(SIGN_IN_MOCK_IDLE, form(fields))).resolves.toEqual({
      error: 'Wrong email or password.',
    });
    expect(cookieJar.set).not.toHaveBeenCalled();
  });

  it('keeps the language the landing sent, as the middleware does after the BFF login', async () => {
    const signingIn = signInMock(
      SIGN_IN_MOCK_IDLE,
      form({ ...credentials, returnTo: '/?lang=es' })
    );

    await expect(signingIn).rejects.toThrow(Redirected);
    expect(redirect).toHaveBeenCalledWith('/?lang=es');
    expect(cookieJar.values.get('avl-locale')).toBe('es');
  });

  it('sets no language without one in returnTo', async () => {
    await expect(
      signInMock(SIGN_IN_MOCK_IDLE, form({ ...credentials, returnTo: '/?lang=fr' }))
    ).rejects.toThrow(Redirected);

    expect(cookieJar.values.has('avl-locale')).toBe(false);
  });

  it('opens a session from the seed and goes back to the page', async () => {
    const signingIn = signInMock(
      SIGN_IN_MOCK_IDLE,
      form({ ...credentials, email: ' Ada@Example.com ', returnTo: '/onboarding/person' })
    );

    await expect(signingIn).rejects.toThrow(Redirected);
    expect(redirect).toHaveBeenCalledWith('/onboarding/person');
    const sessionId = cookieJar.values.get(MOCK_SESSION_COOKIE) ?? '';
    expect(getMockStore().find(sessionId)).toMatchObject({
      email: 'ada@example.com',
      person: null,
    });
    expect(cookieJar.set).toHaveBeenCalledWith(
      MOCK_SESSION_COOKIE,
      sessionId,
      expect.objectContaining({ httpOnly: true, path: '/' })
    );
  });

  it('starts the user with a person when MOCK_USER_HAS_PERSON is on', async () => {
    testEnv.MOCK_USER_HAS_PERSON = true;

    await expect(signInMock(SIGN_IN_MOCK_IDLE, form(credentials))).rejects.toThrow(Redirected);
    const sessionId = cookieJar.values.get(MOCK_SESSION_COOKIE) ?? '';
    expect(getMockStore().find(sessionId)?.person).not.toBeNull();
  });

  it.each([
    ['no returnTo', undefined],
    ['another origin', 'https://evil.example/'],
    ['a protocol-relative URL', '//evil.example/'],
  ])('goes home with %s', async (_case, returnTo) => {
    const fields = returnTo === undefined ? credentials : { ...credentials, returnTo };

    await expect(signInMock(SIGN_IN_MOCK_IDLE, form(fields))).rejects.toThrow(Redirected);
    expect(redirect).toHaveBeenCalledWith('/');
  });

  it('answers nothing when mock mode is off', async () => {
    testEnv.NEXT_PUBLIC_MOCK_MODE = false;

    await expect(signInMock(SIGN_IN_MOCK_IDLE, form(credentials))).rejects.toBeInstanceOf(
      ConfigurationError
    );
  });
});

describe('signOutMock', () => {
  it('closes the session, drops the cookie and goes to the landing', async () => {
    await expect(signInMock(SIGN_IN_MOCK_IDLE, form(credentials))).rejects.toThrow(Redirected);
    const sessionId = cookieJar.values.get(MOCK_SESSION_COOKIE) ?? '';

    await expect(signOutMock()).rejects.toThrow(Redirected);

    expect(getMockStore().find(sessionId)).toBeNull();
    expect(cookieJar.delete).toHaveBeenCalledWith(MOCK_SESSION_COOKIE);
    expect(redirect).toHaveBeenLastCalledWith('http://localhost:3000');
  });

  it('goes to the landing even without a session', async () => {
    await expect(signOutMock()).rejects.toThrow(Redirected);
    expect(redirect).toHaveBeenCalledWith('http://localhost:3000');
  });

  it('answers nothing when mock mode is off', async () => {
    testEnv.NEXT_PUBLIC_MOCK_MODE = false;

    await expect(signOutMock()).rejects.toBeInstanceOf(ConfigurationError);
  });
});
