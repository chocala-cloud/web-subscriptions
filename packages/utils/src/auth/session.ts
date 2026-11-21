import { buildCookieName } from '../cookies/cookie-name';

export interface NeedsLoginInput {
  protocol: string;
  hasCookie: (name: string) => boolean;
  prefix?: string;
  mock: boolean;
}

export function needsLogin({ protocol, hasCookie, prefix, mock }: NeedsLoginInput): boolean {
  // The mock login sets the plain name, even over HTTPS
  const secure = !mock && protocol === 'https:';
  return !hasCookie(buildCookieName('session', { prefix, secure }));
}
