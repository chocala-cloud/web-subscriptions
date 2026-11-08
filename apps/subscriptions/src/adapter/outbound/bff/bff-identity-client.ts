import 'server-only';
import type { IdentityClient, IdentityProfile } from '@repo/core/onboarding';
import { bffGet, failedWith, readBody } from './bff-get';
import { identityBodySchema } from './bodies';

const PATH = '/v1/identities/me';

export class BffIdentityClient implements IdentityClient {
  constructor(
    private readonly baseUrl: string | undefined,
    private readonly cookieHeader: string | null
  ) {}

  async findMe(): Promise<IdentityProfile> {
    const response = await bffGet(this.baseUrl, PATH, this.cookieHeader);
    if (!response.ok) {
      throw failedWith(response, PATH);
    }
    return readBody(response, identityBodySchema, PATH);
  }
}
