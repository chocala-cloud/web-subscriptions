import { z } from 'zod';
import { buildCookieName } from '../cookies/cookie-name';

// Body of cdk-bff-subscriptions GET /auth/session and POST /auth/refresh
export const sessionSchema = z.object({
  identityId: z.string().min(1),
  personId: z.string().min(1).nullable(),
  expiresAt: z.iso.datetime(),
});

export type Session = z.infer<typeof sessionSchema>;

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
