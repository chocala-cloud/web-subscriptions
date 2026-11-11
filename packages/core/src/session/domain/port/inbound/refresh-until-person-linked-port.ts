import type { Session } from '../../model/session';

export type RefreshUntilPersonLinkedOutputValue =
  | { status: 'linked'; session: Session }
  | { status: 'unauthenticated' }
  | { status: 'pending' };

export interface RefreshUntilPersonLinkedPort {
  handle(): Promise<RefreshUntilPersonLinkedOutputValue>;
}
