import { describe, expect, it } from 'vitest';
import { MockIdentityClient } from '@/adapter/outbound/mock/onboarding/mock-identity-client';
import { seedMockUser } from '@/adapter/outbound/mock/store/seed';

describe('MockIdentityClient', () => {
  it('gives the identity of the signed-in user, to prefill the email', async () => {
    const user = seedMockUser({ email: 'ada@example.com', hasPerson: false });

    await expect(new MockIdentityClient(user).findMe()).resolves.toEqual({
      identityId: 'mock-identity',
      personId: 'mock-person',
      email: 'ada@example.com',
    });
  });

  it('fails like the BFF without a signed-in user', async () => {
    await expect(new MockIdentityClient(null).findMe()).rejects.toMatchObject({ statusCode: 401 });
  });
});
