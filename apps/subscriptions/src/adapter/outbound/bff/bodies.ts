import type { IdentityProfile } from '@repo/core/onboarding';
import type { Session } from '@repo/core/session';
import { z } from 'zod';

// Wire formats of cdk-bff-subscriptions: GET /auth/session and POST /auth/refresh
export const sessionBodySchema = z.object({
  identityId: z.string().min(1),
  personId: z.string().min(1).nullable(),
  expiresAt: z.iso.datetime(),
}) satisfies z.ZodType<Session>;

// GET /v1/identities/me (GetIdentity in cdk-modulith-core)
export const identityBodySchema = z.object({
  identityId: z.string().min(1),
  personId: z.string().min(1).nullable(),
  email: z.string(),
}) satisfies z.ZodType<IdentityProfile>;
