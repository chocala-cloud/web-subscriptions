export const DEFAULT_COOKIE_PREFIX = 'avl-';

export interface CookieNameOptions {
  prefix?: string;
  // Browsers reject __Host- cookies that are not Secure: enable only over HTTPS
  secure?: boolean;
}

export function buildCookieName(
  name: string,
  { prefix = DEFAULT_COOKIE_PREFIX, secure = false }: CookieNameOptions = {}
): string {
  const base = `${prefix}${name}`;
  return secure ? `__Host-${base}` : base;
}
