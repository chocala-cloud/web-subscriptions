import type { Organization } from '../../model/organization';

export interface MyOrganizationsClient {
  findMine(): Promise<Organization[] | 'unauthenticated'>;
}
