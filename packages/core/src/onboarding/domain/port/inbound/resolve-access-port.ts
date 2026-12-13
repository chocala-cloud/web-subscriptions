import type { Organization } from '../../../../organizations/domain/model/organization';
import type { PersonSummary } from '../../model/person-summary';

// "done" is no step of the form: the stepper counts only the first two
export type OnboardingStep = 'person' | 'organization' | 'done';

export type ResolveAccessOutputValue =
  | { step: 'login' }
  | { step: 'person' }
  | { step: 'organization'; person: PersonSummary }
  | { step: 'done'; person: PersonSummary; organization: Organization };

export interface ResolveAccessPort {
  handle(): Promise<ResolveAccessOutputValue>;
}
