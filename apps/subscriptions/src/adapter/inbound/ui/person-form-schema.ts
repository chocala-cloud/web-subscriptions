import { COUNTRY_CODES } from '@repo/core/onboarding';
import { z } from 'zod';
import type { PersonFormValidation } from '@/i18n/dictionary';

const MAX_NAME_LENGTH = 100;

// The limits of cdk-modulith-core CreatePerson, checked before sending; empty optionals are omitted
export function createPersonFormSchema(messages: PersonFormValidation) {
  return z.object({
    firstName: z
      .string()
      .trim()
      .min(1, { error: messages.firstNameRequired })
      .max(MAX_NAME_LENGTH, { error: messages.nameTooLong }),
    lastName: z
      .string()
      .trim()
      .max(MAX_NAME_LENGTH, { error: messages.nameTooLong })
      .optional()
      .transform((value) => value || undefined),
    email: z
      .string()
      .trim()
      .pipe(z.email({ error: messages.emailInvalid })),
    nationality: z.enum(COUNTRY_CODES, { error: messages.nationalityRequired }),
  });
}
