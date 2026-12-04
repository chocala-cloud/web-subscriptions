import 'server-only';
import {
  type IdentityClient,
  type PersonLookupClient,
  PrefillPersonUseCase,
  ResolveAccessUseCase,
} from '@repo/core/onboarding';
import { headers } from 'next/headers';
import { cache } from 'react';
import { BffIdentityClient } from '@/adapter/outbound/bff/bff-identity-client';
import { BffPersonLookupClient } from '@/adapter/outbound/bff/bff-person-lookup-client';
import { MockIdentityClient } from '@/adapter/outbound/mock/onboarding/mock-identity-client';
import { MockPersonLookupClient } from '@/adapter/outbound/mock/onboarding/mock-person-lookup-client';
import { findMockUser } from '@/adapter/outbound/mock/session/mock-session';
import type { MockUser } from '@/adapter/outbound/mock/store/mock-store';
import {
  type OriginVerify,
  OriginVerifySecret,
} from '@/adapter/outbound/secretsmanager/origin-verify-secret';
import { env } from '@/config/env';

// Both factories return it: a port added here without its mock fails the type check
interface ServerClients {
  personLookup: PersonLookupClient;
  identity: IdentityClient;
}

function bffServerClients(
  baseUrl: string | undefined,
  cookieHeader: string | null,
  originVerify: OriginVerify
): ServerClients {
  return {
    personLookup: new BffPersonLookupClient(baseUrl, cookieHeader, originVerify),
    identity: new BffIdentityClient(baseUrl, cookieHeader, originVerify),
  };
}

function mockServerClients(user: MockUser | null): ServerClients {
  return {
    personLookup: new MockPersonLookupClient(user),
    identity: new MockIdentityClient(user),
  };
}

// Module scope, unlike the clients: its cache has to outlive the request
const originVerifySecret = new OriginVerifySecret(env.WEB_API_ORIGIN_SECRET_NAME);

// Built once per request (React cache): the BFF adapters carry that request's Cookie
export const getServerUseCases = cache(async () => {
  const clients = env.NEXT_PUBLIC_MOCK_MODE
    ? mockServerClients(await findMockUser())
    : bffServerClients(
        env.WEB_API_URL,
        (await headers()).get('cookie'),
        await originVerifySecret.read()
      );

  return {
    resolveAccess: new ResolveAccessUseCase(clients.personLookup),
    prefillPerson: new PrefillPersonUseCase(clients.identity),
  };
});
