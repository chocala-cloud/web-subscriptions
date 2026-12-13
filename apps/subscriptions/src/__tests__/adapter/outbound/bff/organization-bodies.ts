import type { Organization } from '@repo/core/organizations';

export const losPinos: Organization = {
  orgId: '01JF8XKQ6R4M3N2P1Q0R9S8T7V',
  slug: 'los-pinos-padel',
  name: 'Los Pinos Pádel',
  category: 'SPORTS',
  kind: 'SPORTS_TEAM',
  kindDetails: { sport: 'Pádel' },
  timeZone: 'Europe/Madrid',
};

// cdk-modulith-core's 201 of POST /v1/organizations (tests/integration/fixtures/responses)
export const losPinosBody = {
  ...losPinos,
  createdByPersonId: '01JC5Z8Y6QXD2PHWEXH1FBKA6G',
  createdAt: '2026-12-09T18:00:00.000Z',
};
