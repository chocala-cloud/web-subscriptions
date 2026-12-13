import {
  isValidSlug,
  type KindDetailField,
  type KindDetails,
  kindDetailFields,
} from '@repo/core/organizations';
import { z } from 'zod';
import {
  collapseSpaces,
  DETAIL_MIN_LENGTH,
  isLabel,
  isSentence,
  ORGANIZATION_NAME_MAX_LENGTH,
  ORGANIZATION_NAME_MIN_LENGTH,
} from '@/adapter/inbound/ui/text-rules';
import type { OrganizationFormTexts, OrganizationFormValidation } from '@/i18n/dictionary';
import { fill } from '@/i18n/fill';

// Answers written as sentences; the other text details are names (a company, a sport, a school)
const SENTENCE_DETAILS: ReadonlySet<string> = new Set(['description']);

interface TextRule {
  min: number;
  max: number;
  isValid: (value: string) => boolean;
  invalid: string;
}

function text(validation: OrganizationFormValidation, { min, max, isValid, invalid }: TextRule) {
  return z
    .string()
    .min(min, { error: fill(validation.tooShort, { min }), abort: true })
    .max(max, { error: fill(validation.tooLong, { max }), abort: true })
    .refine(isValid, { error: invalid });
}

function detail(field: KindDetailField, validation: OrganizationFormValidation) {
  const answer = z
    .string()
    .optional()
    .transform((value) => collapseSpaces(value ?? '') || undefined);
  if (field.type === 'choice') {
    return answer;
  }
  const rule = SENTENCE_DETAILS.has(field.key)
    ? { isValid: isSentence, invalid: validation.sentenceInvalid }
    : { isValid: isLabel, invalid: validation.textInvalid };
  return answer.pipe(
    text(validation, { min: DETAIL_MIN_LENGTH, max: field.maxLength, ...rule }).optional()
  );
}

// Only the questions of the kind picked: other keys are dropped, and so are blank answers
function kindDetails(kind: string, validation: OrganizationFormValidation) {
  const fields = kindDetailFields(kind);
  return z
    .object(Object.fromEntries(fields.map((field) => [field.key, detail(field, validation)])))
    .transform(
      (answers): KindDetails =>
        Object.fromEntries(
          Object.entries(answers).filter(
            (entry): entry is [string, string] => entry[1] !== undefined
          )
        )
    );
}

// What CreateOrganization of cdk-modulith-core refuses, and the web's own rules, checked before sending
export function createOrganizationFormSchema(
  { validation, slugStatus }: Pick<OrganizationFormTexts, 'validation' | 'slugStatus'>,
  kind: string
) {
  return z.object({
    name: z
      .string()
      .transform(collapseSpaces)
      .pipe(
        z
          .string()
          .min(1, { error: validation.nameRequired, abort: true })
          .pipe(
            text(validation, {
              min: ORGANIZATION_NAME_MIN_LENGTH,
              max: ORGANIZATION_NAME_MAX_LENGTH,
              isValid: isLabel,
              invalid: validation.textInvalid,
            })
          )
      ),
    slug: z
      .string()
      .min(1, { error: validation.slugRequired, abort: true })
      .refine(isValidSlug, { error: slugStatus.invalid }),
    kind: z.string().min(1, { error: validation.kindRequired }),
    timeZone: z.string().min(1, { error: validation.timeZoneRequired }),
    kindDetails: kindDetails(kind, validation),
  });
}

// What the person types in the address: lower case, and a space read as a hyphen
export function normalizeSlugInput(value: string): string {
  return value.toLowerCase().replace(/\s/g, '-');
}
