import { describe, expect, it, vi } from 'vitest';
import type { OrganizationDraft } from '../../../../organizations/domain/model/organization';
import type { CreateOrganizationResult } from '../../../../organizations/domain/port/outbound/organization-client';
import { CreateOrganizationUseCase } from '../../../../organizations/domain/usecase/create-organization-use-case';

const draft: OrganizationDraft = {
  name: '  Acme Iberia ',
  slug: 'acme-iberia',
  kind: 'COMPANY',
  kindDetails: { company: ' Acme S.L. ', size: 'FROM_11_TO_50', sport: 'Rugby', cause: '  ' },
  timeZone: 'Europe/Madrid',
};

const created: CreateOrganizationResult = {
  status: 'created',
  organization: {
    orgId: 'org-1',
    slug: 'acme-iberia',
    name: 'Acme Iberia',
    category: 'WORK',
    kind: 'COMPANY',
    kindDetails: { company: 'Acme S.L.', size: 'FROM_11_TO_50' },
    timeZone: 'Europe/Madrid',
  },
};

const clientAnswering = (result: CreateOrganizationResult) => ({
  create: vi.fn(async (_draft: OrganizationDraft) => result),
});

describe('CreateOrganizationUseCase', () => {
  it('sends the trimmed name and only the answered details of its kind', async () => {
    const client = clientAnswering(created);

    await expect(new CreateOrganizationUseCase(client).handle(draft)).resolves.toEqual(created);
    expect(client.create).toHaveBeenCalledExactlyOnceWith({
      name: 'Acme Iberia',
      slug: 'acme-iberia',
      kind: 'COMPANY',
      kindDetails: { company: 'Acme S.L.', size: 'FROM_11_TO_50' },
      timeZone: 'Europe/Madrid',
    });
  });

  it.each([
    { status: 'slug-taken', suggestions: ['acme-iberia-1'] },
    { status: 'slug-reserved' },
    { status: 'limit-reached' },
    { status: 'person-missing' },
    { status: 'rejected' },
    { status: 'unauthenticated' },
    { status: 'failed' },
  ] as const satisfies readonly CreateOrganizationResult[])(
    'answers what the API answered: $status',
    async (result) => {
      await expect(
        new CreateOrganizationUseCase(clientAnswering(result)).handle(draft)
      ).resolves.toEqual(result);
    }
  );

  it('refuses a slug that breaks the rules without a call', async () => {
    const client = clientAnswering(created);

    await expect(
      new CreateOrganizationUseCase(client).handle({ ...draft, slug: 'Acme Iberia' })
    ).resolves.toEqual({ status: 'slug-invalid' });
    expect(client.create).not.toHaveBeenCalled();
  });
});
