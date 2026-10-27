import { buildCookieName } from '../cookies/cookie-name';

export interface NeedsLoginInput {
  protocol: string;
  hasCookie: (name: string) => boolean;
  prefix?: string;
  mock: boolean;
}

export function needsLogin({ protocol, hasCookie, prefix, mock }: NeedsLoginInput): boolean {
  if (mock) {
    return false;
  }
  const secure = protocol === 'https:';
  return !hasCookie(buildCookieName('session', { prefix, secure }));
}
