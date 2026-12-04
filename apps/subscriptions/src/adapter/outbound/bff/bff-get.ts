import 'server-only';
import { BackendServiceError, ConfigurationError } from '@repo/utils';
import type { z } from 'zod';
import type { OriginVerify } from '@/adapter/outbound/secretsmanager/origin-verify-secret';

const TIMEOUT_MS = 10_000;
const ORIGIN_VERIFY_HEADER = 'x-amzn-waf-origin-verify';

// SSR -> the BFF's HTTP API (WEB_API_URL, no /api prefix); any failure leaves as BackendServiceError
export async function bffGet(
  baseUrl: string | undefined,
  path: string,
  cookieHeader: string | null,
  originVerify: OriginVerify
): Promise<Response> {
  if (baseUrl === undefined) {
    throw new ConfigurationError('WEB_API_URL is not set');
  }
  const headers: Record<string, string> = {};
  if (cookieHeader) {
    headers.cookie = cookieHeader;
  }
  // Whenever known: the SSR cannot tell the WAF mode, its env vars are fixed at build
  if (originVerify.kind === 'known') {
    headers[ORIGIN_VERIFY_HEADER] = originVerify.value;
  }
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      headers,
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
  // Sent without the header, a 401 is the origin check: "unauthenticated" would loop the login
  if (response.status === 401 && cookieHeader && originVerify.kind === 'unreadable') {
    throw new BackendServiceError(
      `GET ${path} answered 401 without the origin-verify header (secret unreadable)`,
      undefined,
      503
    );
  }
  return response;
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
