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
      WEB_API_ORIGIN_SECRET_NAME: z.string().min(1).optional(),

      NEXT_PUBLIC_MOCK_MODE: z.stringbool().default(false),

      // Mock mode only: the one user /mock/login accepts, and how slow the fake backend answers
      MOCK_USER_EMAIL: z.email().default('ada@example.com'),
      MOCK_USER_PASSWORD: z.string().min(1).default('chocala'),
      MOCK_USER_HAS_PERSON: z.stringbool().default(false),
      MOCK_LATENCY_MS: z.coerce.number().int().min(0).default(300),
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
    WEB_API_ORIGIN_SECRET_NAME: process.env.WEB_API_ORIGIN_SECRET_NAME,
    NEXT_PUBLIC_MOCK_MODE: process.env.NEXT_PUBLIC_MOCK_MODE,
    MOCK_USER_EMAIL: process.env.MOCK_USER_EMAIL,
    MOCK_USER_PASSWORD: process.env.MOCK_USER_PASSWORD,
    MOCK_USER_HAS_PERSON: process.env.MOCK_USER_HAS_PERSON,
    MOCK_LATENCY_MS: process.env.MOCK_LATENCY_MS,
  },
});
