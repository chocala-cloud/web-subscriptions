import { createEnv } from '@repo/utils';
import { z } from 'zod';

export const env = createEnv({
  schema: z.object({
    NEXT_PUBLIC_SUBSCRIPTIONS_URL: z.url(),
    NEXT_PUBLIC_CDN_BASE_URL: z.url().optional(),
    NEXT_PUBLIC_MOCK_MODE: z.stringbool().default(false),
  }),
  runtimeEnv: {
    NEXT_PUBLIC_SUBSCRIPTIONS_URL: process.env.NEXT_PUBLIC_SUBSCRIPTIONS_URL,
    NEXT_PUBLIC_CDN_BASE_URL: process.env.NEXT_PUBLIC_CDN_BASE_URL,
    NEXT_PUBLIC_MOCK_MODE: process.env.NEXT_PUBLIC_MOCK_MODE,
  },
});
