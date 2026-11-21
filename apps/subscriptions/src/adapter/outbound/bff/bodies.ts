import type { IdentityProfile } from '@repo/core/onboarding';
import { z } from 'zod';

// GET /v1/identities/me (auth function of cdk-bff-subscriptions)
export const identityBodySchema = z.object({
  identityId: z.string().min(1),
  personId: z.string().min(1).nullable(),
  email: z.string(),
}) satisfies z.ZodType<IdentityProfile>;

// GET /v1/people/me (person function of cdk-modulith-core): its 404 when the caller has no person
export const personNotFoundBodySchema = z.object({ code: z.literal('person_not_found') });
