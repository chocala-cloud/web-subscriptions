import 'server-only';
import type { MockUser } from './mock-store';

export interface MockSeed {
  email: string;
  hasPerson: boolean;
}

export function seedMockUser({ email, hasPerson }: MockSeed): MockUser {
  return {
    identityId: 'mock-identity',
    personId: 'mock-person',
    email,
    person: hasPerson
      ? { firstName: 'Ada', lastName: 'Lovelace', email, nationality: 'GB', locale: 'en' }
      : null,
    organizations: [],
  };
}
