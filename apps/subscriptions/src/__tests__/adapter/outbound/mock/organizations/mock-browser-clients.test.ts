import type { OrganizationDraft } from '@repo/core/organizations';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  checkMockSlug,
  createMockOrganization,
} from '@/adapter/outbound/mock/organizations/mock-organization-actions';
import { MockOrganizationClient } from '@/adapter/outbound/mock/organizations/mock-organization-client';
import { MockSlugClient } from '@/adapter/outbound/mock/organizations/mock-slug-client';

vi.mock('@/adapter/outbound/mock/organizations/mock-organization-actions', () => ({
  checkMockSlug: vi.fn(),
  createMockOrganization: vi.fn(),
}));

const draft: OrganizationDraft = {
  name: 'Los Leones',
  slug: 'los-leones',
  kind: 'SPORTS_TEAM',
  kindDetails: {},
  timeZone: 'Europe/Madrid',
};

const failing = async () => {
  throw new Error('mock mode is off');
};

beforeEach(() => {
  vi.mocked(checkMockSlug).mockReset();
  vi.mocked(createMockOrganization).mockReset();
});

describe('MockSlugClient', () => {
  it('answers what the server action answered', async () => {
    vi.mocked(checkMockSlug).mockResolvedValue({ status: 'taken', suggestions: ['acme-2'] });

    await expect(new MockSlugClient().check('acme')).resolves.toEqual({
      status: 'taken',
      suggestions: ['acme-2'],
    });
    expect(checkMockSlug).toHaveBeenCalledWith('acme');
  });

  it('reads a failed call to the server action as unknown', async () => {
    vi.mocked(checkMockSlug).mockImplementation(failing);

    await expect(new MockSlugClient().check('acme')).resolves.toEqual({ status: 'unknown' });
  });
});

describe('MockOrganizationClient', () => {
  it('answers what the server action answered', async () => {
    vi.mocked(createMockOrganization).mockResolvedValue({ status: 'limit-reached' });

    await expect(new MockOrganizationClient().create(draft)).resolves.toEqual({
      status: 'limit-reached',
    });
    expect(createMockOrganization).toHaveBeenCalledWith(draft);
  });

  it('reads a failed call to the server action as a failure', async () => {
    vi.mocked(createMockOrganization).mockImplementation(failing);

    await expect(new MockOrganizationClient().create(draft)).resolves.toEqual({
      status: 'failed',
    });
  });
});
