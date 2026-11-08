import type { PersonDetails } from '@repo/core/onboarding';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffPersonClient } from '@/adapter/outbound/bff/bff-person-client';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const details: PersonDetails = { firstName: 'Ada', email: 'ada@example.com', nationality: 'GB' };

describe('BffPersonClient', () => {
  it('posts the details as JSON through the proxy', async () => {
    const fetchMock = stubFetch(json(201, {}));

    await expect(new BffPersonClient().create(details)).resolves.toBe('created');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/people',
      expect.objectContaining({
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(details),
      })
    );
  });

  it.each([
    [409, 'exists'],
    [400, 'rejected'],
    [401, 'unauthenticated'],
    [500, 'failed'],
  ] as const)('reads %i as %s', async (status, result) => {
    stubFetch(empty(status));

    await expect(new BffPersonClient().create(details)).resolves.toBe(result);
  });

  it('asks the session endpoint after a 403 and reads a lost session', async () => {
    const fetchMock = stubFetch(empty(403), empty(401));

    await expect(new BffPersonClient().create(details)).resolves.toBe('unauthenticated');
    expect(fetchMock.mock.calls[1]?.[0]).toBe('/api/auth/session');
  });

  it('reads a 403 with a live session as a failure', async () => {
    stubFetch(empty(403), json(200, {}));

    await expect(new BffPersonClient().create(details)).resolves.toBe('failed');
  });

  it('reads a network failure as a failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      })
    );

    await expect(new BffPersonClient().create(details)).resolves.toBe('failed');
  });
});
