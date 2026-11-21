import { createEnv } from '@repo/utils';
import { z } from 'zod';

// What browser code may read: NEXT_PUBLIC_* only, inlined by Next at build time
export const publicEnv = createEnv({
  schema: z.object({
    NEXT_PUBLIC_MOCK_MODE: z.stringbool().default(false),
  }),
  runtimeEnv: {
    NEXT_PUBLIC_MOCK_MODE: process.env.NEXT_PUBLIC_MOCK_MODE,
  },
});
