import type { IdentityClient, IdentityProfile } from '@repo/core/onboarding';
import { BackendServiceError } from '@repo/utils';
import type { MockUser } from '../store/mock-store';

export class MockIdentityClient implements IdentityClient {
  constructor(private readonly user: MockUser | null) {}

  async findMe(): Promise<IdentityProfile> {
    if (this.user === null) {
      throw new BackendServiceError('GET /v1/identities/me answered 401', undefined, 401);
    }
    const { identityId, personId, email } = this.user;
    return { identityId, personId, email };
  }
}
