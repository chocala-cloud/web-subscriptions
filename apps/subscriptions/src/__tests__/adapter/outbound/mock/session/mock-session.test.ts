import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  findMockUser,
  MOCK_SESSION_COOKIE,
  readMockSessionId,
} from '@/adapter/outbound/mock/session/mock-session';
import { getMockStore } from '@/adapter/outbound/mock/store/mock-store';
import { seedMockUser } from '@/adapter/outbound/mock/store/seed';
import { cookieJar, resetMockWorld } from '../fakes';

vi.mock('@/config/env', async () => ({ env: (await import('../fakes')).testEnv }));
vi.mock('next/headers', async () => ({
  cookies: async () => (await import('../fakes')).cookieJar,
}));

beforeEach(resetMockWorld);

describe('mock session', () => {
  it('uses the cookie name the middleware checks over HTTP', () => {
    expect(MOCK_SESSION_COOKIE).toBe('avl-session');
  });

  it('finds nobody without a session cookie', async () => {
    await expect(readMockSessionId()).resolves.toBeUndefined();
    await expect(findMockUser()).resolves.toBeNull();
  });

  it('finds the user of an open session', async () => {
    const user = seedMockUser({ email: 'ada@example.com', hasPerson: false });
    cookieJar.values.set(MOCK_SESSION_COOKIE, getMockStore().open(user));

    await expect(findMockUser()).resolves.toEqual(user);
  });

  it('finds nobody for a session the store lost, as after a restart', async () => {
    cookieJar.values.set(MOCK_SESSION_COOKIE, 'from-before-the-restart');

    await expect(findMockUser()).resolves.toBeNull();
  });
});
