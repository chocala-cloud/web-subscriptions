import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffSessionClient } from '@/adapter/outbound/bff/bff-session-client';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const client = () => new BffSessionClient('https://api.test', 'avl-session=s-1');
const body = { identityId: 'i-1', personId: null, expiresAt: '2026-12-01T10:00:00.000Z' };

describe('BffSessionClient', () => {
  it('reads the session the BFF knows', async () => {
    const fetchMock = stubFetch(json(200, body));

    await expect(client().find()).resolves.toEqual(body);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.test/auth/session');
  });

  it('answers null when the BFF does not know the session', async () => {
    stubFetch(empty(401));

    await expect(client().find()).resolves.toBeNull();
  });

  it('fails with the status of any other answer', async () => {
    stubFetch(empty(500));

    await expect(client().find()).rejects.toMatchObject({ statusCode: 500 });
  });

  it('rejects an expiresAt that is not an ISO date-time', async () => {
    stubFetch(json(200, { ...body, expiresAt: 'tomorrow' }));

    await expect(client().find()).rejects.toMatchObject({ statusCode: 502 });
  });
});
