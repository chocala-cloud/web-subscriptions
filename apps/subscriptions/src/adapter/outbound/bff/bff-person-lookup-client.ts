import 'server-only';
import type { PersonLookupClient, PersonLookupResult } from '@repo/core/onboarding';
import type { OriginVerify } from '@/adapter/outbound/secretsmanager/origin-verify-secret';
import { bffGet, failedWith, readBody } from './bff-get';
import { personBodySchema, personNotFoundBodySchema } from './bodies';

const PATH = '/v1/people/me';

export class BffPersonLookupClient implements PersonLookupClient {
  constructor(
    private readonly baseUrl: string | undefined,
    private readonly cookieHeader: string | null,
    private readonly originVerify: OriginVerify
  ) {}

  async findMe(): Promise<PersonLookupResult> {
    const response = await bffGet(this.baseUrl, PATH, this.cookieHeader, this.originVerify);
    if (response.ok) {
      return readBody(response, personBodySchema, PATH);
    }
    if (response.status === 401) {
      return 'unauthenticated';
    }
    // The HTTP API answers its own 404 for a route it lacks: read that as a failure, not as no person
    if (response.status === 404 && (await isPersonNotFound(response))) {
      return 'missing';
    }
    throw failedWith(response, PATH);
  }
}

async function isPersonNotFound(response: Response): Promise<boolean> {
  return personNotFoundBodySchema.safeParse(await response.json().catch(() => null)).success;
}
