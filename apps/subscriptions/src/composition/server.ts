import 'server-only';
import { PrefillPersonUseCase } from '@repo/core/onboarding';
import { ResolveAccessUseCase } from '@repo/core/session';
import { headers } from 'next/headers';
import { cache } from 'react';
import { BffIdentityClient } from '@/adapter/outbound/bff/bff-identity-client';
import { BffSessionClient } from '@/adapter/outbound/bff/bff-session-client';
import { MockIdentityClient } from '@/adapter/outbound/mock/mock-identity-client';
import { MockSessionClient } from '@/adapter/outbound/mock/mock-session-client';
import { env } from '@/config/env';

// Built once per request (React cache): the BFF adapters carry that request's Cookie
export const getServerUseCases = cache(async () => {
  const cookieHeader = (await headers()).get('cookie');
  const mock = env.NEXT_PUBLIC_MOCK_MODE;
  const sessionClient = mock
    ? new MockSessionClient()
    : new BffSessionClient(env.WEB_API_URL, cookieHeader);
  const identityClient = mock
    ? new MockIdentityClient()
    : new BffIdentityClient(env.WEB_API_URL, cookieHeader);

  return {
    resolveAccess: new ResolveAccessUseCase(sessionClient),
    prefillPerson: new PrefillPersonUseCase(identityClient),
  };
});
