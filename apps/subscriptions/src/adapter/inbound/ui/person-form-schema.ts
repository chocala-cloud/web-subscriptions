import { CALLING_CODES, COUNTRY_CODES } from '@repo/core/onboarding';
import { z } from 'zod';
import {
  collapseSpaces,
  EMAIL_MAX_LENGTH,
  isPersonName,
  PERSON_NAME_MAX_LENGTH,
} from '@/adapter/inbound/ui/text-rules';
import type { PersonFormValidation } from '@/i18n/dictionary';
import { fill } from '@/i18n/fill';

// CreatePerson's limits and the web's own rules, checked before sending; empty optionals are omitted
export function createPersonFormSchema(messages: PersonFormValidation) {
  const personName = z
    .string()
    .max(PERSON_NAME_MAX_LENGTH, {
      error: fill(messages.nameTooLong, { max: PERSON_NAME_MAX_LENGTH }),
      abort: true,
    })
    .refine(isPersonName, { error: messages.nameInvalid });

  return z
    .object({
      firstName: z
        .string()
        .transform(collapseSpaces)
        .pipe(
          z.string().min(1, { error: messages.firstNameRequired, abort: true }).pipe(personName)
        ),
      lastName: z
        .string()
        .optional()
        .transform((value) => collapseSpaces(value ?? '') || undefined)
        .pipe(personName.optional()),
      email: z
        .string()
        .trim()
        .pipe(
          z
            .email({ error: messages.emailInvalid })
            .max(EMAIL_MAX_LENGTH, { error: messages.emailInvalid })
        ),
      nationality: z.enum(COUNTRY_CODES, { error: messages.nationalityRequired }),
      phonePrefix: z.enum(COUNTRY_CODES, { error: messages.phoneInvalid }),
      // People type spaces, dots, dashes and brackets; the API takes digits only
      phoneNumber: z
        .string()
        .transform((value) => value.replace(/[\s.()-]/g, ''))
        .pipe(
          z
            .string()
            .min(1, { error: messages.phoneRequired, abort: true })
            .regex(/^[0-9]{4,15}$/, { error: messages.phoneInvalid })
        ),
    })
    .transform(({ phonePrefix, phoneNumber, ...details }) => ({
      ...details,
      phone: { prefix: CALLING_CODES[phonePrefix], number: phoneNumber },
    }));
}
