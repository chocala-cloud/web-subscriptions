import { describe, expect, it } from 'vitest';
import { MockPersonLookupClient } from '@/adapter/outbound/mock/onboarding/mock-person-lookup-client';
import { seedMockUser } from '@/adapter/outbound/mock/store/seed';

describe('MockPersonLookupClient', () => {
  it('reads no signed-in user as unauthenticated', async () => {
    await expect(new MockPersonLookupClient(null).findMe()).resolves.toBe('unauthenticated');
  });

  it('reads a user without a person as missing', async () => {
    const user = seedMockUser({ email: 'ada@example.com', hasPerson: false });

    await expect(new MockPersonLookupClient(user).findMe()).resolves.toBe('missing');
  });

  it('finds the person of the user', async () => {
    const user = seedMockUser({ email: 'ada@example.com', hasPerson: true });

    await expect(new MockPersonLookupClient(user).findMe()).resolves.toEqual({ firstName: 'Ada' });
  });
});
