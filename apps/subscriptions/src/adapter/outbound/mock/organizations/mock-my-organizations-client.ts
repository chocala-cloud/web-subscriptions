import type { MyOrganizationsClient, Organization } from '@repo/core/organizations';
import type { MockUser } from '../store/mock-store';

export class MockMyOrganizationsClient implements MyOrganizationsClient {
  constructor(private readonly user: MockUser | null) {}

  async findMine(): Promise<Organization[] | 'unauthenticated'> {
    return this.user === null ? 'unauthenticated' : this.user.organizations;
  }
}
