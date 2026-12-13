import type { CatalogClient, Category, Plan, Value } from '@repo/core/catalog';

// What cdk-modulith-core's catalog serves (modules/catalog/.../domain/model/catalog.py)
export const MOCK_CATEGORIES: Category[] = [
  {
    code: 'WORK',
    name: 'Work',
    kinds: [
      { code: 'COMPANY', name: 'A company' },
      { code: 'COMPANY_TEAM', name: 'A team in a company' },
    ],
  },
  {
    code: 'SPORTS',
    name: 'Sports and esports',
    kinds: [
      { code: 'SPORTS_TEAM', name: 'Sports team or club' },
      { code: 'ESPORTS_TEAM', name: 'Esports team' },
    ],
  },
  {
    code: 'EDUCATION',
    name: 'Education',
    kinds: [
      { code: 'STUDENTS', name: 'Students' },
      { code: 'CLASS', name: 'A class or course' },
    ],
  },
  {
    code: 'COMMUNITY',
    name: 'Community and personal',
    kinds: [
      { code: 'VOLUNTEERS', name: 'Volunteers or non-profit' },
      { code: 'FRIENDS_FAMILY', name: 'Friends and family' },
      { code: 'OTHER', name: 'Something else' },
    ],
  },
];

const value = (code: string, name: string, categories: string[]): Value => ({
  code,
  name,
  description: '',
  categories,
  kinds: [],
  plans: ['FREE'],
});

export const MOCK_VALUES: Value[] = [
  value('OWNERSHIP', 'Ownership', ['WORK']),
  value('CUSTOMER_FIRST', 'Customer first', ['WORK']),
  value('TEAMWORK', 'Teamwork', ['WORK', 'EDUCATION', 'COMMUNITY']),
  value('BOLD_IDEAS', 'Bold ideas', ['WORK']),
  value('INTEGRITY', 'Integrity', ['WORK']),
  value('EFFORT', 'Effort', ['SPORTS']),
  value('TEAM_PLAY', 'Team play', ['SPORTS']),
  value('GOOD_COMMS', 'Good comms', ['SPORTS']),
  value('LEADERSHIP', 'Leadership', ['SPORTS']),
  value('CLUTCH_MOMENT', 'Clutch moment', ['SPORTS']),
  value('HELPING_OUT', 'Helping out', ['EDUCATION']),
  value('CURIOSITY', 'Curiosity', ['EDUCATION']),
  value('PERSEVERANCE', 'Perseverance', ['EDUCATION']),
  value('GREAT_IDEA', 'Great idea', ['EDUCATION']),
  value('SHOWING_UP', 'Showing up', ['COMMUNITY']),
  value('KINDNESS', 'Kindness', ['COMMUNITY']),
  value('INITIATIVE', 'Initiative', ['COMMUNITY']),
  value('GENEROSITY', 'Generosity', ['COMMUNITY']),
];

export const MOCK_PLANS: Plan[] = [
  { code: 'FREE', name: 'Free', entitlements: { maxPeople: 5, kudosCap: 10, maxValues: 5 } },
];

export class MockCatalogClient implements CatalogClient {
  async listCategories(): Promise<Category[]> {
    return MOCK_CATEGORIES;
  }

  async listValues(): Promise<Value[]> {
    return MOCK_VALUES;
  }

  async listPlans(): Promise<Plan[]> {
    return MOCK_PLANS;
  }
}
