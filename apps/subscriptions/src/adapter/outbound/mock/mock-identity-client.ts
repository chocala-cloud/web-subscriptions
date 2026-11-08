import type { IdentityClient, IdentityProfile } from '@repo/core/onboarding';
import { MOCK_SESSION } from './mock-session-client';

export class MockIdentityClient implements IdentityClient {
  async findMe(): Promise<IdentityProfile> {
    return {
      identityId: MOCK_SESSION.identityId,
      personId: MOCK_SESSION.personId,
      email: 'mock@example.com',
    };
  }
}
