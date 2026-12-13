import { describe, expect, it } from 'vitest';
import { recallJustCreated, rememberJustCreated } from '@/adapter/inbound/ui/just-created';

describe('just-created', () => {
  it('remembers nothing until an organization is created, then that one', () => {
    const organization = {
      orgId: 'org-1',
      slug: 'los-pumas',
      name: 'Los Pumas',
      category: 'SPORTS',
      kind: 'SPORTS_TEAM',
      kindDetails: {},
      timeZone: 'Europe/Madrid',
    };

    expect(recallJustCreated()).toBeNull();
    rememberJustCreated(organization);
    expect(recallJustCreated()).toBe(organization);
  });
});
