import 'server-only';
import { createEnv } from '@repo/utils';
import { z } from 'zod';

export const env = createEnv({
  schema: z
    .object({
      NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

      NEXT_PUBLIC_LANDING_URL: z.url(),

      COOKIE_PREFIX: z.string().min(1).default('avl-'),

      WEB_API_URL: z.url().optional(),

      NEXT_PUBLIC_MOCK_MODE: z.stringbool().default(false),
    })
    .refine((vars) => vars.NEXT_PUBLIC_MOCK_MODE || vars.WEB_API_URL !== undefined, {
      message: 'required unless NEXT_PUBLIC_MOCK_MODE=true',
      path: ['WEB_API_URL'],
    }),
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_LANDING_URL: process.env.NEXT_PUBLIC_LANDING_URL,
    COOKIE_PREFIX: process.env.COOKIE_PREFIX,
    WEB_API_URL: process.env.WEB_API_URL,
    NEXT_PUBLIC_MOCK_MODE: process.env.NEXT_PUBLIC_MOCK_MODE,
  },
});
