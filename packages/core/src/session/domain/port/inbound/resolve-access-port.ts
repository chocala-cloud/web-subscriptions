import type { Session } from '../../model/session';

export type ResolveAccessOutputValue =
  | { step: 'login' }
  | { step: 'onboarding'; session: Session }
  | { step: 'ready'; session: Session };

export interface ResolveAccessPort {
  handle(): Promise<ResolveAccessOutputValue>;
}
