import type { Session } from '../../model/session';

export type LinkPersonOutputValue =
  | { status: 'linked'; session: Session }
  | { status: 'unauthenticated' }
  | { status: 'pending' };

export interface LinkPersonPort {
  handle(): Promise<LinkPersonOutputValue>;
}
