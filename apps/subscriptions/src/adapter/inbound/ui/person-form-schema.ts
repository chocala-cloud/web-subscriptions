import { COUNTRY_CODES } from '@repo/core/onboarding';
import { z } from 'zod';

const MAX_NAME_LENGTH = 100;

// The limits of cdk-modulith-core CreatePerson, checked before sending; empty optionals are omitted
export const personFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, { error: 'Enter your first name' })
    .max(MAX_NAME_LENGTH, { error: 'Use at most 100 characters' }),
  lastName: z
    .string()
    .trim()
    .max(MAX_NAME_LENGTH, { error: 'Use at most 100 characters' })
    .optional()
    .transform((value) => value || undefined),
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: 'Enter a valid email' })),
  nationality: z.enum(COUNTRY_CODES, { error: 'Choose your nationality' }),
});
