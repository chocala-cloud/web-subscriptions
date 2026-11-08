import { describe, expect, it } from 'vitest';
import { MockIdentityClient } from '@/adapter/outbound/mock/mock-identity-client';
import { MOCK_SESSION, MockSessionClient } from '@/adapter/outbound/mock/mock-session-client';

describe('mock adapters', () => {
  it('keep the user signed in and with a person', async () => {
    await expect(new MockSessionClient().find()).resolves.toEqual(MOCK_SESSION);
    expect(MOCK_SESSION.personId).not.toBeNull();
  });

  it('give the identity of that same session', async () => {
    await expect(new MockIdentityClient().findMe()).resolves.toMatchObject({
      identityId: MOCK_SESSION.identityId,
      personId: MOCK_SESSION.personId,
    });
  });
});
