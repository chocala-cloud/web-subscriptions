import 'server-only';
import { BackendServiceError, ConfigurationError } from '@repo/utils';
import type { z } from 'zod';

const TIMEOUT_MS = 10_000;

// SSR -> the BFF's HTTP API (WEB_API_URL, no /api prefix); any failure leaves as BackendServiceError
export async function bffGet(
  baseUrl: string | undefined,
  path: string,
  cookieHeader: string | null
): Promise<Response> {
  if (baseUrl === undefined) {
    throw new ConfigurationError('WEB_API_URL is not set');
  }
  try {
    return await fetch(`${baseUrl}${path}`, {
      headers: cookieHeader ? { cookie: cookieHeader } : {},
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === 'TimeoutError';
    throw new BackendServiceError(
      `GET ${path} ${timedOut ? 'timed out' : 'failed'}`,
      undefined,
      timedOut ? 504 : 503,
      { cause: error }
    );
  }
}

export function failedWith(response: Response, path: string): BackendServiceError {
  return new BackendServiceError(
    `GET ${path} answered ${response.status}`,
    undefined,
    response.status
  );
}

export async function readBody<T>(
  response: Response,
  schema: z.ZodType<T>,
  path: string
): Promise<T> {
  const body = schema.safeParse(await response.json().catch(() => null));
  if (!body.success) {
    throw new BackendServiceError(`GET ${path} returned an unexpected body`, undefined, 502);
  }
  return body.data;
}
