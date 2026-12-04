import type { OnboardingStep } from '@repo/core/onboarding';

export interface PersonFormValidation {
  firstNameRequired: string;
  nameTooLong: string;
  emailInvalid: string;
  nationalityRequired: string;
}

// Plain strings only: a client component receives them as props
export interface PersonFormTexts {
  firstName: string;
  lastName: string;
  email: string;
  emailHelper: string;
  nationality: string;
  nationalityPlaceholder: string;
  submit: string;
  submitting: string;
  failures: { rejected: string; failed: string };
  validation: PersonFormValidation;
}

export const INDUSTRIES = [
  'technology',
  'professional-services',
  'finance',
  'healthcare',
  'retail',
  'manufacturing',
  'education',
  'hospitality',
  'public-sector',
  'other',
] as const;

export type Industry = (typeof INDUSTRIES)[number];

export interface OrganizationFormTexts {
  company: string;
  name: string;
  industry: string;
  industryPlaceholder: string;
  industries: Record<Industry, string>;
  currency: string;
  currencyHelper: string;
  registrationNumber: string;
  registrationNumberHelper: string;
  vatNumber: string;
  vatNumberHelper: string;
  address: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  submit: string;
  footer: string;
}

export interface Dictionary {
  meta: { title: string; description: string };
  header: { colorMode: string; signOut: string };
  stepper: {
    label: string;
    caption: (current: number, total: number) => string;
    steps: Record<OnboardingStep, string>;
  };
  person: { title: string; description: string; form: PersonFormTexts };
  organization: { title: string; description: string; form: OrganizationFormTexts };
}
