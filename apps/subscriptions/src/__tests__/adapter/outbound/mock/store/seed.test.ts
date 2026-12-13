import { describe, expect, it } from 'vitest';
import { seedMockUser } from '@/adapter/outbound/mock/store/seed';

describe('seedMockUser', () => {
  it('starts the user at the person step', () => {
    expect(seedMockUser({ email: 'ada@example.com', hasPerson: false })).toEqual({
      identityId: 'mock-identity',
      personId: 'mock-person',
      email: 'ada@example.com',
      person: null,
      organizations: [],
    });
  });

  it('gives the user a person with the seed email when asked to', () => {
    expect(seedMockUser({ email: 'ada@example.com', hasPerson: true }).person).toEqual({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      nationality: 'GB',
      locale: 'en',
    });
  });
});
