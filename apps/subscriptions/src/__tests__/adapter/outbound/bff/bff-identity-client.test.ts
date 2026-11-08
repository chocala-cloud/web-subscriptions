import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffIdentityClient } from '@/adapter/outbound/bff/bff-identity-client';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const client = () => new BffIdentityClient('https://api.test', 'avl-session=s-1');

describe('BffIdentityClient', () => {
  it('reads the identity of the session', async () => {
    const identity = { identityId: 'i-1', personId: null, email: 'ada@example.com' };
    const fetchMock = stubFetch(json(200, identity));

    await expect(client().findMe()).resolves.toEqual(identity);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.test/v1/identities/me');
  });

  it('fails with the status the BFF answered', async () => {
    stubFetch(empty(404));

    await expect(client().findMe()).rejects.toMatchObject({ statusCode: 404 });
  });
});
