import { createEnv } from '@repo/utils';
import { z } from 'zod';

// What browser code may read: NEXT_PUBLIC_* only, inlined by Next at build time
export const publicEnv = createEnv({
  schema: z.object({
    NEXT_PUBLIC_MOCK_MODE: z.stringbool().default(false),
    NEXT_PUBLIC_CLARITY_PROJECT_ID: z
      .string()
      .regex(/^[a-z0-9]+$/)
      .optional(),
    NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN: z
      .string()
      .regex(/^[a-z0-9.-]+$/)
      .optional(),
  }),
  runtimeEnv: {
    NEXT_PUBLIC_MOCK_MODE: process.env.NEXT_PUBLIC_MOCK_MODE,
    NEXT_PUBLIC_CLARITY_PROJECT_ID: process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID,
    NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN: process.env.NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN,
  },
});
