import 'server-only';
import { BackendServiceError, ConfigurationError, type Session, sessionSchema } from '@repo/utils';
import { env } from '@/lib/config/env';

const TIMEOUT_MS = 10_000;

const MOCK_SESSION: Session = {
  identityId: 'mock-identity',
  personId: 'mock-person',
  expiresAt: '2099-01-01T00:00:00.000Z',
};

export interface ISessionService {
  // null when the BFF does not know the session (401): the caller sends the user to the login
  getSession(cookieHeader: string | null): Promise<Session | null>;
}

export interface SessionServiceOptions {
  baseUrl: string | undefined;
  mock: boolean;
}

export class SessionService implements ISessionService {
  constructor(private readonly options: SessionServiceOptions) {}

  async getSession(cookieHeader: string | null): Promise<Session | null> {
    if (this.options.mock) {
      return MOCK_SESSION;
    }
    if (this.options.baseUrl === undefined) {
      throw new ConfigurationError('WEB_API_URL is not set');
    }

    const response = await this.request(`${this.options.baseUrl}/auth/session`, cookieHeader);
    if (response.status === 401) {
      return null;
    }
    if (!response.ok) {
      throw new BackendServiceError(
        `GET /auth/session answered ${response.status}`,
        undefined,
        response.status
      );
    }

    const body = sessionSchema.safeParse(await response.json().catch(() => null));
    if (!body.success) {
      throw new BackendServiceError(
        'GET /auth/session returned an unexpected body',
        undefined,
        502
      );
    }
    return body.data;
  }

  private async request(url: string, cookieHeader: string | null): Promise<Response> {
    try {
      return await fetch(url, {
        headers: cookieHeader ? { cookie: cookieHeader } : {},
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === 'TimeoutError';
      throw new BackendServiceError(
        `GET /auth/session ${timedOut ? 'timed out' : 'failed'}`,
        undefined,
        timedOut ? 504 : 503,
        { cause: error }
      );
    }
  }
}

export const sessionService = new SessionService({
  baseUrl: env.WEB_API_URL,
  mock: env.NEXT_PUBLIC_MOCK_MODE,
});
