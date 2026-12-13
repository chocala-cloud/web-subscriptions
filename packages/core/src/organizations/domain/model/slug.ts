// ADR-012 decision 4: what cdk-modulith-core accepts as a slug, checked before any call
export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 39;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Latin letters that NFKD leaves whole
const FOLDED: Record<string, string> = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', ł: 'l', đ: 'd' };

export function isValidSlug(slug: string): boolean {
  return (
    slug.length >= SLUG_MIN_LENGTH && slug.length <= SLUG_MAX_LENGTH && SLUG_PATTERN.test(slug)
  );
}

// Empty when the name gives no valid slug, so the screen never proposes one the check refuses
export function proposeSlug(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[ßæœøłđ]/g, (letter) => FOLDED[letter] ?? letter)
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+/, '')
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/-+$/, '');
  return isValidSlug(slug) ? slug : '';
}
