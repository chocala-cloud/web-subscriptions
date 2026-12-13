import { describe, expect, it, vi } from 'vitest';
import type { Category, Plan, Value } from '../../../../catalog/domain/model/catalog';
import type { CatalogClient } from '../../../../catalog/domain/port/outbound/catalog-client';
import { LoadCatalogUseCase } from '../../../../catalog/domain/usecase/load-catalog-use-case';

const categories: Category[] = [
  { code: 'WORK', name: 'Work', kinds: [{ code: 'COMPANY', name: 'A company' }] },
];
const values: Value[] = [
  {
    code: 'OWNERSHIP',
    name: 'Ownership',
    description: 'Takes responsibility.',
    categories: ['WORK'],
    kinds: [],
    plans: ['FREE'],
  },
];
const free: Plan = {
  code: 'FREE',
  name: 'Free',
  entitlements: { maxPeople: 5, kudosCap: 10, maxValues: 5 },
};
const team: Plan = { ...free, code: 'TEAM', name: 'Team' };

const clientServing = (plans: Plan[]): CatalogClient => ({
  listCategories: vi.fn(async () => categories),
  listValues: vi.fn(async () => values),
  listPlans: vi.fn(async () => plans),
});

describe('LoadCatalogUseCase', () => {
  it('loads the three lists and picks the free plan', async () => {
    const client = clientServing([team, free]);

    await expect(new LoadCatalogUseCase(client).handle()).resolves.toEqual({
      categories,
      values,
      freePlan: free,
    });
    expect(client.listCategories).toHaveBeenCalledTimes(1);
    expect(client.listValues).toHaveBeenCalledTimes(1);
    expect(client.listPlans).toHaveBeenCalledTimes(1);
  });

  it('answers no free plan when the catalogue serves none', async () => {
    await expect(new LoadCatalogUseCase(clientServing([team])).handle()).resolves.toMatchObject({
      freePlan: null,
    });
  });

  it('lets a failed list through, so the screen never renders half a catalogue', async () => {
    const client: CatalogClient = {
      ...clientServing([free]),
      listValues: async () => {
        throw new Error('GET /v1/values answered 500');
      },
    };

    await expect(new LoadCatalogUseCase(client).handle()).rejects.toThrow('answered 500');
  });
});
