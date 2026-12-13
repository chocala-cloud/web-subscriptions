import type { OrganizationDraft } from '@repo/core/organizations';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffOrganizationClient } from '@/adapter/outbound/bff/bff-organization-client';
import { losPinos, losPinosBody } from './organization-bodies';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const draft: OrganizationDraft = {
  name: 'Los Pinos Pádel',
  slug: 'los-pinos-padel',
  kind: 'SPORTS_TEAM',
  kindDetails: { sport: 'Pádel' },
  timeZone: 'Europe/Madrid',
};

const error = (code: string, extra: object = {}) => ({ code, message: code, ...extra });

describe('BffOrganizationClient', () => {
  it('posts the draft as JSON through the proxy, and nothing else', async () => {
    const fetchMock = stubFetch(json(201, losPinosBody));

    await expect(new BffOrganizationClient().create(draft)).resolves.toEqual({
      status: 'created',
      organization: losPinos,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/organizations',
      expect.objectContaining({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(draft),
      })
    );
  });

  it('reads the 409 slug_taken with its suggestions', async () => {
    stubFetch(json(409, error('slug_taken', { suggestions: ['los-pinos-padel-2'] })));

    await expect(new BffOrganizationClient().create(draft)).resolves.toEqual({
      status: 'slug-taken',
      suggestions: ['los-pinos-padel-2'],
    });
  });

  it.each([
    [400, 'slug_invalid', 'slug-invalid'],
    [400, 'slug_reserved', 'slug-reserved'],
    [400, 'invalid_request_body', 'rejected'],
    [403, 'person_not_found', 'person-missing'],
    [403, 'organization_limit_reached', 'limit-reached'],
  ])('reads %i %s as %s', async (status, code, result) => {
    stubFetch(json(status, error(code)));

    await expect(new BffOrganizationClient().create(draft)).resolves.toEqual({ status: result });
  });

  it('reads a session the authorizer refuses as unauthenticated', async () => {
    stubFetch(json(401, { message: 'Unauthorized' }));

    await expect(new BffOrganizationClient().create(draft)).resolves.toEqual({
      status: 'unauthenticated',
    });
  });

  it.each([
    ['the WAF 403, which has no code', json(403, { message: 'Forbidden' })],
    ['a 409 of another kind', json(409, error('conflict'))],
    ['a code the web does not know', json(400, error('name_too_long'))],
    ['a 500', empty(500)],
    ['a 201 it cannot read', json(201, { orgId: 'o-1' })],
  ])('reads %s as a failure', async (_case, response) => {
    stubFetch(response);

    await expect(new BffOrganizationClient().create(draft)).resolves.toEqual({
      status: 'failed',
    });
  });

  it('reads a network failure as a failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      })
    );

    await expect(new BffOrganizationClient().create(draft)).resolves.toEqual({
      status: 'failed',
    });
  });
});
