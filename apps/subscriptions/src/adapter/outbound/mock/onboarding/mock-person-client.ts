import type { CreatePersonResult, PersonClient, PersonDetails } from '@repo/core/onboarding';
import { createMockPerson } from './mock-person-actions';

// Browser side: the httpOnly session cookie and the store live on the server, behind the action
export class MockPersonClient implements PersonClient {
  async create(details: PersonDetails): Promise<CreatePersonResult> {
    try {
      return await createMockPerson(details);
    } catch {
      return 'failed';
    }
  }
}
