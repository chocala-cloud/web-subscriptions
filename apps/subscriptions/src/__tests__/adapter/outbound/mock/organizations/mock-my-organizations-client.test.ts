import { describe, expect, it } from 'vitest';
import { MockMyOrganizationsClient } from '@/adapter/outbound/mock/organizations/mock-my-organizations-client';
import { seedMockUser } from '@/adapter/outbound/mock/store/seed';

const organization = {
  orgId: 'mock-org-los-pumas',
  slug: 'los-pumas',
  name: 'Los Pumas',
  category: 'SPORTS',
  kind: 'SPORTS_TEAM',
  kindDetails: {},
  timeZone: 'Europe/Madrid',
};

describe('MockMyOrganizationsClient', () => {
  it('reads no signed-in user as unauthenticated', async () => {
    await expect(new MockMyOrganizationsClient(null).findMine()).resolves.toBe('unauthenticated');
  });

  it('lists the organizations of the user', async () => {
    const user = {
      ...seedMockUser({ email: 'ada@example.com', hasPerson: true }),
      organizations: [organization],
    };

    await expect(new MockMyOrganizationsClient(user).findMine()).resolves.toEqual([organization]);
  });
});
