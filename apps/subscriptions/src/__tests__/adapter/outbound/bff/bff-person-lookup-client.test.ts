import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffPersonLookupClient } from '@/adapter/outbound/bff/bff-person-lookup-client';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const client = () => new BffPersonLookupClient('https://api.test', 'avl-session=s-1');

describe('BffPersonLookupClient', () => {
  it('finds the person of the session', async () => {
    const fetchMock = stubFetch(json(200, { personId: 'p-1', firstName: 'Ada' }));

    await expect(client().findMe()).resolves.toBe('found');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test/v1/people/me',
      expect.objectContaining({ headers: { cookie: 'avl-session=s-1' } })
    );
  });

  it('reads the person function 404 as a session without a person', async () => {
    stubFetch(json(404, { code: 'person_not_found', message: 'person not found' }));

    await expect(client().findMe()).resolves.toBe('missing');
  });

  it('reads a session the authorizer refuses as unauthenticated', async () => {
    stubFetch(empty(401));

    await expect(client().findMe()).resolves.toBe('unauthenticated');
  });

  it.each([
    ['the HTTP API 404 of a route it lacks', json(404, { message: 'Not Found' })],
    ['a 404 without a body', empty(404)],
  ])('fails on %s instead of sending the user back to the person step', async (_case, response) => {
    stubFetch(response);

    await expect(client().findMe()).rejects.toMatchObject({ statusCode: 404 });
  });

  it.each([403, 500])('fails with the %i the BFF answered', async (status) => {
    stubFetch(empty(status));

    await expect(client().findMe()).rejects.toMatchObject({ statusCode: status });
  });
});
