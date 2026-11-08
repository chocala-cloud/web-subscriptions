import type { Session } from '../../model/session';

export type RefreshResult =
  | { status: 'refreshed'; session: Session }
  | { status: 'unauthenticated' }
  | { status: 'failed' };

export interface SessionRefreshClient {
  refresh(): Promise<RefreshResult>;
}
