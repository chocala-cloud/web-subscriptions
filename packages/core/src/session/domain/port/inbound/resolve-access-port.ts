import type { Session } from '../../model/session';

export type OnboardingStep = 'person' | 'organization';

export type ResolveAccessOutputValue =
  | { step: 'login' }
  | { step: OnboardingStep; session: Session };

export interface ResolveAccessPort {
  handle(): Promise<ResolveAccessOutputValue>;
}
