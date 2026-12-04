import 'server-only';
import type { IdentityClient, IdentityProfile } from '@repo/core/onboarding';
import type { OriginVerify } from '@/adapter/outbound/secretsmanager/origin-verify-secret';
import { bffGet, failedWith, readBody } from './bff-get';
import { identityBodySchema } from './bodies';

const PATH = '/v1/identities/me';

export class BffIdentityClient implements IdentityClient {
  constructor(
    private readonly baseUrl: string | undefined,
    private readonly cookieHeader: string | null,
    private readonly originVerify: OriginVerify
  ) {}

  async findMe(): Promise<IdentityProfile> {
    const response = await bffGet(this.baseUrl, PATH, this.cookieHeader, this.originVerify);
    if (!response.ok) {
      throw failedWith(response, PATH);
    }
    return readBody(response, identityBodySchema, PATH);
  }
}
