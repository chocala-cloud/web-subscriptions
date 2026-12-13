import type { PersonDetails } from '@repo/core/onboarding';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BffPersonClient } from '@/adapter/outbound/bff/bff-person-client';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const details: PersonDetails = {
  firstName: 'Ada',
  email: 'ada@example.com',
  nationality: 'GB',
  locale: 'es',
};

describe('BffPersonClient', () => {
  it('posts the details, with the language, as JSON through the proxy', async () => {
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

  it('sends the phone as the one mobile in the list CreatePerson takes', async () => {
    const fetchMock = stubFetch(json(201, {}));

    await new BffPersonClient().create({
      ...details,
      phone: { prefix: '+34', number: '612345678' },
    });

    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
      ...details,
      phones: [{ prefix: '+34', number: '612345678', type: 'MOBILE' }],
    });
  });

  it.each([
    [400, 'rejected'],
    [401, 'unauthenticated'],
    [403, 'failed'],
    [500, 'failed'],
  ] as const)('reads %i as %s', async (status, result) => {
    const fetchMock = stubFetch(empty(status));

    await expect(new BffPersonClient().create(details)).resolves.toBe(result);
    expect(fetchMock).toHaveBeenCalledTimes(1);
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
