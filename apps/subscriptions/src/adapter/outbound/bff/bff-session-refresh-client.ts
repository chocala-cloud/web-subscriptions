import type { RefreshResult, SessionRefreshClient } from '@repo/core/session';
import { sessionBodySchema } from './bodies';

// Browser side: through the Amplify proxy, so the BFF's Set-Cookie lands on this origin
export class BffSessionRefreshClient implements SessionRefreshClient {
  async refresh(): Promise<RefreshResult> {
    try {
      const response = await fetch('/api/auth/refresh', { method: 'POST', cache: 'no-store' });
      if (response.status === 401) {
        return { status: 'unauthenticated' };
      }
      if (!response.ok) {
        return { status: 'failed' };
      }
      const body = sessionBodySchema.safeParse(await response.json());
      return body.success ? { status: 'refreshed', session: body.data } : { status: 'failed' };
    } catch {
      return { status: 'failed' };
    }
  }
}
