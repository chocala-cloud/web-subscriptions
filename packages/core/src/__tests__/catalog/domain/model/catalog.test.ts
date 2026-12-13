import { describe, expect, it } from 'vitest';
import { startingValues, type Value } from '../../../../catalog/domain/model/catalog';

const value = (code: string, overrides: Partial<Value> = {}): Value => ({
  code,
  name: code,
  description: '',
  categories: [],
  kinds: [],
  plans: ['FREE'],
  ...overrides,
});

const values = [
  value('OWNERSHIP', { categories: ['WORK'] }),
  value('TEAMWORK', { categories: ['WORK', 'EDUCATION'] }),
  value('EFFORT', { categories: ['SPORTS'] }),
  value('CLUTCH_MOMENT', { kinds: ['ESPORTS_TEAM'] }),
  value('PAID_ONLY', { categories: ['WORK'], plans: ['TEAM'] }),
];

const codes = (list: Value[]) => list.map(({ code }) => code);

describe('startingValues', () => {
  it('offers the values of the category on the plan, in catalogue order', () => {
    expect(codes(startingValues(values, 'WORK', 'COMPANY', 'FREE'))).toEqual([
      'OWNERSHIP',
      'TEAMWORK',
    ]);
  });

  it('offers a value listed for the kind even outside its category', () => {
    expect(codes(startingValues(values, 'SPORTS', 'ESPORTS_TEAM', 'FREE'))).toEqual([
      'EFFORT',
      'CLUTCH_MOMENT',
    ]);
  });

  it('offers nothing for a category no value lists', () => {
    expect(startingValues(values, 'COMMUNITY', 'OTHER', 'FREE')).toEqual([]);
  });
});
