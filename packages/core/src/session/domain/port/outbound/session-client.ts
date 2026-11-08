import type { Session } from '../../model/session';

export interface SessionClient {
  // null when the BFF does not know the session
  find(): Promise<Session | null>;
}
