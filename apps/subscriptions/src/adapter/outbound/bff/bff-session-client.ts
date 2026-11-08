import 'server-only';
import type { Session, SessionClient } from '@repo/core/session';
import { bffGet, failedWith, readBody } from './bff-get';
import { sessionBodySchema } from './bodies';

const PATH = '/auth/session';

export class BffSessionClient implements SessionClient {
  constructor(
    private readonly baseUrl: string | undefined,
    private readonly cookieHeader: string | null
  ) {}

  async find(): Promise<Session | null> {
    const response = await bffGet(this.baseUrl, PATH, this.cookieHeader);
    if (response.status === 401) {
      return null;
    }
    if (!response.ok) {
      throw failedWith(response, PATH);
    }
    return readBody(response, sessionBodySchema, PATH);
  }
}
