import { describe, expect, it } from 'vitest';
import { kindDetailFields } from '../../../../organizations/domain/model/kind-details';

const keys = (kind: string) => kindDetailFields(kind).map(({ key }) => key);

describe('kindDetailFields', () => {
  it.each([
    ['COMPANY', ['company', 'size']],
    ['COMPANY_TEAM', ['company']],
    ['SPORTS_TEAM', ['sport']],
    ['ESPORTS_TEAM', ['game']],
    ['STUDENTS', ['school']],
    ['CLASS', ['course']],
    ['VOLUNTEERS', ['cause']],
    ['FRIENDS_FAMILY', []],
    ['OTHER', ['description']],
  ])('asks a %s the keys CreateOrganization takes', (kind, expected) => {
    expect(keys(kind)).toEqual(expected);
  });

  it('offers the five company sizes', () => {
    expect(kindDetailFields('COMPANY')[1]).toEqual({
      key: 'size',
      type: 'choice',
      options: ['FROM_1_TO_10', 'FROM_11_TO_50', 'FROM_51_TO_200', 'FROM_201_TO_1000', 'OVER_1000'],
    });
  });

  it('asks nothing of a kind it does not know', () => {
    expect(kindDetailFields('ROBOTS')).toEqual([]);
  });
});
