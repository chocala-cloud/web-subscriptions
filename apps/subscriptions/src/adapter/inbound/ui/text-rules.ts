// Stricter than cdk-modulith-core, which checks only lengths (names up to 100, details up to 60–200)
export const PERSON_NAME_MAX_LENGTH = 50;
export const ORGANIZATION_NAME_MIN_LENGTH = 2;
export const ORGANIZATION_NAME_MAX_LENGTH = 60;
export const DETAIL_MIN_LENGTH = 2;
export const EMAIL_MAX_LENGTH = 254;
// 15 digits plus the spaces, dots, dashes and brackets people type between them
export const PHONE_INPUT_MAX_LENGTH = 20;

const PERSON_NAME = /^\p{L}[\p{L}\p{M}]*(?:(?:[ '’-]|\. ?)\p{L}[\p{L}\p{M}]*)*\.?$/u;
const LABEL = /^[\p{L}\p{N}](?:[\p{L}\p{M}\p{N} &'’.,()-]*[\p{L}\p{M}\p{N}.)])?$/u;
const REPEATED_MARK = /([&'’.,()-])\1/u;
const SENTENCE = /^[\p{L}\p{M}\p{N} .,;:!?¡¿'’"“”()&/-]+$/u;
const LETTER = /\p{L}/u;

export function collapseSpaces(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

// Words of letters joined by one space, apostrophe, hyphen or dot: "Ana María", "O'Neill", "J. R."
export function isPersonName(value: string): boolean {
  return PERSON_NAME.test(value);
}

// Letters and numbers, with spaces and single . , & ' - ( ) between them: "AT&T", "C.D. Leganés"
export function isLabel(value: string): boolean {
  return LABEL.test(value) && !REPEATED_MARK.test(value);
}

// Free text: letters, numbers and punctuation, no symbols or emoji
export function isSentence(value: string): boolean {
  return SENTENCE.test(value) && LETTER.test(value);
}
