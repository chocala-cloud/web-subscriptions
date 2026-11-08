import { BackendServiceError, ConfigurationError } from '@repo/utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { bffGet, failedWith, readBody } from '@/adapter/outbound/bff/bff-get';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

describe('bffGet', () => {
  it('needs WEB_API_URL', async () => {
    await expect(bffGet(undefined, '/auth/session', null)).rejects.toBeInstanceOf(
      ConfigurationError
    );
  });

  it('forwards the browser Cookie and never caches', async () => {
    const fetchMock = stubFetch(empty(200));

    await bffGet('https://api.test', '/auth/session', 'avl-session=s-1');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test/auth/session',
      expect.objectContaining({ headers: { cookie: 'avl-session=s-1' }, cache: 'no-store' })
    );
  });

  it('sends no Cookie header when the browser sent none', async () => {
    const fetchMock = stubFetch(empty(200));

    await bffGet('https://api.test', '/auth/session', null);

    expect(fetchMock.mock.calls[0]?.[1]?.headers).toEqual({});
  });

  it('turns a network failure into a 503 that keeps its cause', async () => {
    const cause = new TypeError('fetch failed');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw cause;
      })
    );

    const error = await bffGet('https://api.test', '/auth/session', null).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(BackendServiceError);
    expect(error).toMatchObject({ statusCode: 503, cause });
  });

  it('turns a timeout into a 504', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new DOMException('The operation timed out.', 'TimeoutError');
      })
    );

    await expect(bffGet('https://api.test', '/auth/session', null)).rejects.toMatchObject({
      statusCode: 504,
    });
  });
});

describe('failedWith', () => {
  it('keeps the status the BFF answered', () => {
    expect(failedWith(empty(500), '/auth/session')).toMatchObject({
      statusCode: 500,
      message: 'GET /auth/session answered 500',
    });
  });
});

describe('readBody', () => {
  const schema = z.object({ id: z.string() });

  it('returns a body that matches the schema', async () => {
    await expect(readBody(json(200, { id: 'x' }), schema, '/x')).resolves.toEqual({ id: 'x' });
  });

  it('answers 502 to a body that is not JSON', async () => {
    await expect(
      readBody(new Response('<html>', { status: 200 }), schema, '/x')
    ).rejects.toMatchObject({ statusCode: 502 });
  });

  it('answers 502 to a body with another shape', async () => {
    await expect(readBody(json(200, { id: 1 }), schema, '/x')).rejects.toMatchObject({
      statusCode: 502,
    });
  });
});
