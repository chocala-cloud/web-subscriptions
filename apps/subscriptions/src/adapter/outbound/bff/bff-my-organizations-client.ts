import 'server-only';
import type { MyOrganizationsClient, Organization } from '@repo/core/organizations';
import type { OriginVerify } from '@/adapter/outbound/secretsmanager/origin-verify-secret';
import { bffGet, failedWith, readBody } from './bff-get';
import { organizationListBodySchema } from './bodies';

const PATH = '/v1/people/me/organizations';

export class BffMyOrganizationsClient implements MyOrganizationsClient {
  constructor(
    private readonly baseUrl: string | undefined,
    private readonly cookieHeader: string | null,
    private readonly originVerify: OriginVerify
  ) {}

  async findMine(): Promise<Organization[] | 'unauthenticated'> {
    const response = await bffGet(this.baseUrl, PATH, this.cookieHeader, this.originVerify);
    if (response.status === 401) {
      return 'unauthenticated';
    }
    if (!response.ok) {
      throw failedWith(response, PATH);
    }
    return readBody(response, organizationListBodySchema, PATH);
  }
}
