export type OnboardingStep = 'person' | 'organization';

export interface ResolveAccessOutputValue {
  step: 'login' | OnboardingStep;
}

export interface ResolveAccessPort {
  handle(): Promise<ResolveAccessOutputValue>;
}
