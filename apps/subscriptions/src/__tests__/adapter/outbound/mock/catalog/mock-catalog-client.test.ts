import { startingValues } from '@repo/core/catalog';
import { describe, expect, it } from 'vitest';
import { MockCatalogClient } from '@/adapter/outbound/mock/catalog/mock-catalog-client';

const client = new MockCatalogClient();

describe('MockCatalogClient', () => {
  it('serves the four categories, each with its kinds, in the API order', async () => {
    const categories = await client.listCategories();

    expect(categories.map(({ code, kinds }) => [code, kinds.map((kind) => kind.code)])).toEqual([
      ['WORK', ['COMPANY', 'COMPANY_TEAM']],
      ['SPORTS', ['SPORTS_TEAM', 'ESPORTS_TEAM']],
      ['EDUCATION', ['STUDENTS', 'CLASS']],
      ['COMMUNITY', ['VOLUNTEERS', 'FRIENDS_FAMILY', 'OTHER']],
    ]);
  });

  it('serves five starting values per category, as many as the free plan allows', async () => {
    const [values, [free], categories] = await Promise.all([
      client.listValues(),
      client.listPlans(),
      client.listCategories(),
    ]);

    expect(free).toEqual({
      code: 'FREE',
      name: 'Free',
      entitlements: { maxPeople: 5, kudosCap: 10, maxValues: 5 },
    });
    for (const { code, kinds } of categories) {
      expect(startingValues(values, code, kinds[0]?.code ?? '', 'FREE'), code).toHaveLength(5);
    }
  });
});
