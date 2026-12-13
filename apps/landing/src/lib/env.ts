import { createEnv } from '@repo/utils';
import { z } from 'zod';

export const env = createEnv({
  schema: z.object({
    NEXT_PUBLIC_SUBSCRIPTIONS_URL: z.url(),
    NEXT_PUBLIC_CDN_BASE_URL: z.url().optional(),
    NEXT_PUBLIC_MOCK_MODE: z.stringbool().default(false),
    NEXT_PUBLIC_SITE_URL: z.url(),
    NEXT_PUBLIC_SEO_INDEXABLE: z.stringbool().default(false),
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
    NEXT_PUBLIC_SUBSCRIPTIONS_URL: process.env.NEXT_PUBLIC_SUBSCRIPTIONS_URL,
    NEXT_PUBLIC_CDN_BASE_URL: process.env.NEXT_PUBLIC_CDN_BASE_URL,
    NEXT_PUBLIC_MOCK_MODE: process.env.NEXT_PUBLIC_MOCK_MODE,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SEO_INDEXABLE: process.env.NEXT_PUBLIC_SEO_INDEXABLE,
    NEXT_PUBLIC_CLARITY_PROJECT_ID: process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID,
    NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN: process.env.NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN,
  },
});
