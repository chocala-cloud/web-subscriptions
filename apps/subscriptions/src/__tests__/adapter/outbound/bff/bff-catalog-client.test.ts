import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffCatalogClient } from '@/adapter/outbound/bff/bff-catalog-client';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const client = () =>
  new BffCatalogClient('https://api.test', 'avl-session=s-1', { kind: 'known', value: 'origin' });

const work = {
  code: 'WORK',
  name: 'Work',
  kinds: [{ code: 'COMPANY', name: 'A company' }],
};
const ownership = {
  code: 'OWNERSHIP',
  name: 'Ownership',
  description: 'Takes responsibility for the outcome and sees things through.',
  categories: ['WORK'],
  kinds: [],
  plans: ['FREE'],
};
const freeEntitlements = {
  maxPeople: 5,
  kudosCap: 10,
  maxValues: 5,
  teamValues: false,
  maxTeams: 1,
  maxFreeOrganizations: 1,
};

describe('BffCatalogClient', () => {
  it('reads the categories with their kinds, with the cookie and the origin proof', async () => {
    const fetchMock = stubFetch(json(200, [work]));

    await expect(client().listCategories()).resolves.toEqual([work]);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test/v1/organizations/categories',
      expect.objectContaining({
        headers: { cookie: 'avl-session=s-1', 'x-amzn-waf-origin-verify': 'origin' },
      })
    );
  });

  it('reads the values', async () => {
    const fetchMock = stubFetch(json(200, [ownership]));

    await expect(client().listValues()).resolves.toEqual([ownership]);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.test/v1/values');
  });

  it('reads the plans, keeping only the entitlements the web shows', async () => {
    const fetchMock = stubFetch(
      json(200, [{ code: 'FREE', name: 'Free', entitlements: freeEntitlements }])
    );

    await expect(client().listPlans()).resolves.toEqual([
      { code: 'FREE', name: 'Free', entitlements: { maxPeople: 5, kudosCap: 10, maxValues: 5 } },
    ]);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.test/v1/plans');
  });

  it('fails with the status the BFF answered', async () => {
    stubFetch(empty(500));

    await expect(client().listValues()).rejects.toMatchObject({ statusCode: 500 });
  });

  it('fails on a body it cannot read', async () => {
    stubFetch(json(200, [{ code: 'WORK' }]));

    await expect(client().listCategories()).rejects.toMatchObject({ statusCode: 502 });
  });
});
