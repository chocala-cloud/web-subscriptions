import 'server-only';
import { buildCookieName } from '@repo/utils';
import { cookies } from 'next/headers';
import { env } from '@/config/env';
import { getMockStore, type MockUser } from '../store/mock-store';

// The name the middleware checks in mock mode: the mock signs in the way the BFF does
export const MOCK_SESSION_COOKIE = buildCookieName('session', { prefix: env.COOKIE_PREFIX });
export const MOCK_SESSION_COOKIE_OPTIONS = { httpOnly: true, sameSite: 'lax', path: '/' } as const;

export async function readMockSessionId(): Promise<string | undefined> {
  return (await cookies()).get(MOCK_SESSION_COOKIE)?.value;
}

// null for no cookie and for a session the store lost, as after a restart of the dev server
export async function findMockUser(): Promise<MockUser | null> {
  const sessionId = await readMockSessionId();
  return sessionId === undefined ? null : getMockStore().find(sessionId);
}
