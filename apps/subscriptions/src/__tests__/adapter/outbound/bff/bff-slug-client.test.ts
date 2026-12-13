import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffSlugClient } from '@/adapter/outbound/bff/bff-slug-client';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

describe('BffSlugClient', () => {
  it('asks the proxy about the slug', async () => {
    const fetchMock = stubFetch(json(200, { slug: 'los-pumas', status: 'AVAILABLE' }));

    await expect(new BffSlugClient().check('los-pumas')).resolves.toEqual({
      status: 'available',
    });
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/v1/organizations/slugs/los-pumas');
  });

  it('reads a taken slug with its suggestions', async () => {
    stubFetch(
      json(200, {
        slug: 'los-pinos-padel',
        status: 'TAKEN',
        suggestions: ['los-pinos-padel-2', 'los-pinos-padel-3'],
      })
    );

    await expect(new BffSlugClient().check('los-pinos-padel')).resolves.toEqual({
      status: 'taken',
      suggestions: ['los-pinos-padel-2', 'los-pinos-padel-3'],
    });
  });

  it('reads a taken slug with no suggestion left', async () => {
    stubFetch(json(200, { slug: 'acme', status: 'TAKEN' }));

    await expect(new BffSlugClient().check('acme')).resolves.toEqual({
      status: 'taken',
      suggestions: [],
    });
  });

  it.each([
    ['RESERVED', 'reserved'],
    ['RETIRED', 'retired'],
  ])('reads %s as %s', async (status, result) => {
    stubFetch(json(200, { slug: 'admin', status }));

    await expect(new BffSlugClient().check('admin')).resolves.toEqual({ status: result });
  });

  it('reads the 400 slug_invalid as invalid', async () => {
    stubFetch(json(400, { code: 'slug_invalid', message: 'slug breaks the slug rules' }));

    await expect(new BffSlugClient().check('abc')).resolves.toEqual({ status: 'invalid' });
  });

  it.each([
    ['a 429', empty(429)],
    ['a 500', empty(500)],
    ['a status it does not know', json(200, { slug: 'abc', status: 'FROZEN' })],
  ])('reads %s as unknown, so the person may still try', async (_case, response) => {
    stubFetch(response);

    await expect(new BffSlugClient().check('abc')).resolves.toEqual({ status: 'unknown' });
  });

  it('reads a network failure as unknown', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      })
    );

    await expect(new BffSlugClient().check('abc')).resolves.toEqual({ status: 'unknown' });
  });
});
