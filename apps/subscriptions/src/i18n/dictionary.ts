import type { OnboardingStep } from '@repo/core/onboarding';

// The steps the stepper counts: the done screen is none
export type FormStep = Exclude<OnboardingStep, 'done'>;

// {max} is filled in by the schema
export interface PersonFormValidation {
  firstNameRequired: string;
  nameTooLong: string;
  nameInvalid: string;
  emailInvalid: string;
  nationalityRequired: string;
  phoneRequired: string;
  phoneInvalid: string;
}

// Plain strings only: a client component receives them as props
export interface PersonFormTexts {
  firstName: string;
  lastName: string;
  email: string;
  emailHelper: string;
  phone: string;
  phonePrefix: string;
  nationality: string;
  nationalityPlaceholder: string;
  submit: string;
  submitting: string;
  failures: { rejected: string; failed: string };
  validation: PersonFormValidation;
}

// "Not you?" leads into the header's sign-out label
export interface PersonTexts {
  title: string;
  description: string;
  notYou: string;
  form: PersonFormTexts;
}

// The catalogue's codes, translated; a code missing here shows the name the API serves
export interface CatalogTexts {
  categories: Readonly<Record<string, { name: string; description: string }>>;
  kinds: Readonly<Record<string, string>>;
  values: Readonly<Record<string, string>>;
}

// {min} and {max} are filled in by the schema; textInvalid covers the name and the short details
export interface OrganizationFormValidation {
  nameRequired: string;
  tooShort: string;
  tooLong: string;
  textInvalid: string;
  sentenceInvalid: string;
  slugRequired: string;
  kindRequired: string;
  timeZoneRequired: string;
}

// {slug}, {count}, {people} and {kudos} are filled in the browser: a function cannot reach it.
// **…** marks the words the design sets in bold
export interface OrganizationFormTexts {
  name: string;
  nameHelper: string;
  namePlaceholder: string;
  slug: string;
  slugStatus: {
    checking: string;
    available: string;
    taken: string;
    takenWithoutSuggestions: string;
    reserved: string;
    retired: string;
    invalid: string;
    unknown: string;
  };
  category: string;
  categoryHelper: string;
  kind: string;
  optional: string;
  // Keyed by the kindDetails key (company, size, sport…)
  details: Readonly<Record<string, { label: string; placeholder: string }>>;
  companySizes: Readonly<Record<string, string>>;
  values: string;
  valuesHelper: string;
  timeZone: string;
  timeZoneHelper: string;
  freePlan: string;
  submit: string;
  submitting: string;
  footer: string;
  failures: { rejected: string; failed: string };
  validation: OrganizationFormValidation;
  limit: { title: string; description: string; benefitsTitle: string; benefits: string[] };
  catalog: CatalogTexts;
}

export interface DoneTexts {
  // {name}: the person's first name
  title: string;
  description: string;
  // The note on the card: {name} the person, {organization} the organization
  cardFrom: string;
  cardMessage: string;
  underConstructionTitle: string;
  underConstruction: string;
  kinds: CatalogTexts['kinds'];
}

export interface Dictionary {
  meta: { title: string; description: string };
  header: { colorMode: string; signOut: string };
  stepper: {
    label: string;
    caption: (current: number, total: number) => string;
    done: string;
    steps: Record<FormStep, string>;
  };
  person: PersonTexts;
  organization: { title: string; description: string; form: OrganizationFormTexts };
  done: DoneTexts;
}
