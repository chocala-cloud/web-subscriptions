import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffSessionRefreshClient } from '@/adapter/outbound/bff/bff-session-refresh-client';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const session = { identityId: 'i-1', personId: 'p-1', expiresAt: '2026-12-01T10:00:00.000Z' };

describe('BffSessionRefreshClient', () => {
  it('posts to the BFF through the proxy and reads the rotated session', async () => {
    const fetchMock = stubFetch(json(200, session));

    await expect(new BffSessionRefreshClient().refresh()).resolves.toEqual({
      status: 'refreshed',
      session,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/refresh',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('reports a session the BFF no longer knows', async () => {
    stubFetch(empty(401));

    await expect(new BffSessionRefreshClient().refresh()).resolves.toEqual({
      status: 'unauthenticated',
    });
  });

  it.each([
    ['an error status', empty(500)],
    ['an unexpected body', json(200, { identityId: 'i-1' })],
  ])('reports %s as a failed attempt', async (_case, response) => {
    stubFetch(response);

    await expect(new BffSessionRefreshClient().refresh()).resolves.toEqual({ status: 'failed' });
  });

  it('reports a network failure as a failed attempt', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      })
    );

    await expect(new BffSessionRefreshClient().refresh()).resolves.toEqual({ status: 'failed' });
  });
});
