import type { PersonLookupClient, PersonLookupResult } from '@repo/core/onboarding';
import type { MockUser } from '../store/mock-store';

export class MockPersonLookupClient implements PersonLookupClient {
  constructor(private readonly user: MockUser | null) {}

  async findMe(): Promise<PersonLookupResult> {
    if (this.user === null) {
      return 'unauthenticated';
    }
    return this.user.person === null ? 'missing' : { firstName: this.user.person.firstName };
  }
}
