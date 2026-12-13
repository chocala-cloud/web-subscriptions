import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffMyOrganizationsClient } from '@/adapter/outbound/bff/bff-my-organizations-client';
import { losPinos, losPinosBody } from './organization-bodies';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const client = () =>
  new BffMyOrganizationsClient('https://api.test', 'avl-session=s-1', { kind: 'absent' });

describe('BffMyOrganizationsClient', () => {
  it('reads the organizations of the session, without the fields the web does not use', async () => {
    const fetchMock = stubFetch(json(200, [losPinosBody]));

    await expect(client().findMine()).resolves.toEqual([losPinos]);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test/v1/people/me/organizations',
      expect.objectContaining({ headers: { cookie: 'avl-session=s-1' } })
    );
  });

  it('reads a person in no organization as an empty list', async () => {
    stubFetch(json(200, []));

    await expect(client().findMine()).resolves.toEqual([]);
  });

  it('reads a session the authorizer refuses as unauthenticated', async () => {
    stubFetch(empty(401));

    await expect(client().findMine()).resolves.toBe('unauthenticated');
  });

  it('fails on a body it cannot read', async () => {
    stubFetch(json(200, { organizations: [] }));

    await expect(client().findMine()).rejects.toMatchObject({ statusCode: 502 });
  });

  it.each([403, 404, 500])('fails with the %i the BFF answered', async (status) => {
    stubFetch(empty(status));

    await expect(client().findMine()).rejects.toMatchObject({ statusCode: status });
  });
});
