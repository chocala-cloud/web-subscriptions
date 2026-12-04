import { BackendServiceError, ConfigurationError } from '@repo/utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { bffGet, failedWith, readBody } from '@/adapter/outbound/bff/bff-get';
import type { OriginVerify } from '@/adapter/outbound/secretsmanager/origin-verify-secret';
import { empty, json, stubFetch } from './responses';

afterEach(() => vi.unstubAllGlobals());

const ABSENT: OriginVerify = { kind: 'absent' };
const UNREADABLE: OriginVerify = { kind: 'unreadable' };
const KNOWN: OriginVerify = { kind: 'known', value: 'origin-value' };

describe('bffGet', () => {
  it('needs WEB_API_URL', async () => {
    await expect(bffGet(undefined, '/auth/session', null, ABSENT)).rejects.toBeInstanceOf(
      ConfigurationError
    );
  });

  it('forwards the browser Cookie and never caches', async () => {
    const fetchMock = stubFetch(empty(200));

    await bffGet('https://api.test', '/auth/session', 'avl-session=s-1', ABSENT);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.test/auth/session',
      expect.objectContaining({ headers: { cookie: 'avl-session=s-1' }, cache: 'no-store' })
    );
  });

  it('sends no Cookie header when the browser sent none', async () => {
    const fetchMock = stubFetch(empty(200));

    await bffGet('https://api.test', '/auth/session', null, ABSENT);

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

    const error = await bffGet('https://api.test', '/auth/session', null, ABSENT).catch(
      (e: unknown) => e
    );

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

    await expect(bffGet('https://api.test', '/auth/session', null, ABSENT)).rejects.toMatchObject({
      statusCode: 504,
    });
  });

  it('proves its origin with the WAF header, next to the Cookie', async () => {
    const fetchMock = stubFetch(empty(200));

    await bffGet('https://api.test', '/v1/people/me', 'avl-session=s-1', KNOWN);

    expect(fetchMock.mock.calls[0]?.[1]?.headers).toEqual({
      cookie: 'avl-session=s-1',
      'x-amzn-waf-origin-verify': 'origin-value',
    });
  });

  it.each([
    ['not configured', ABSENT],
    ['configured but unreadable', UNREADABLE],
  ])('sends no origin header when the secret is %s', async (_case, originVerify) => {
    const fetchMock = stubFetch(empty(200));

    await bffGet('https://api.test', '/v1/people/me', 'avl-session=s-1', originVerify);

    expect(fetchMock.mock.calls[0]?.[1]?.headers).toEqual({ cookie: 'avl-session=s-1' });
  });

  it('fails on a 401 to a session sent without the unreadable secret, so the login cannot loop', async () => {
    stubFetch(empty(401));

    const error = await bffGet(
      'https://api.test',
      '/v1/people/me',
      'avl-session=s-1',
      UNREADABLE
    ).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(BackendServiceError);
    expect(error).toMatchObject({ statusCode: 503 });
  });

  it.each([
    ['the secret is not configured', 'avl-session=s-1', ABSENT],
    ['the header went with it', 'avl-session=s-1', KNOWN],
    ['the browser sent no Cookie', null, UNREADABLE],
  ] as const)('hands a 401 back to the client when %s', async (_case, cookie, originVerify) => {
    stubFetch(empty(401));

    const response = await bffGet('https://api.test', '/v1/people/me', cookie, originVerify);

    expect(response.status).toBe(401);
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
