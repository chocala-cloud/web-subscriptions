import type { Category, Plan, Value } from '@repo/core/catalog';
import type { IdentityProfile, PersonSummary } from '@repo/core/onboarding';
import type { Organization } from '@repo/core/organizations';
import { z } from 'zod';

// GET /v1/identities/me (auth function of cdk-bff-subscriptions)
export const identityBodySchema = z.object({
  identityId: z.string().min(1),
  personId: z.string().min(1).nullable(),
  email: z.string(),
}) satisfies z.ZodType<IdentityProfile>;

// GET /v1/people/me (person function of cdk-modulith-core): what the screens show of the person
export const personBodySchema = z.object({
  firstName: z.string().min(1),
}) satisfies z.ZodType<PersonSummary>;

// GET /v1/people/me (person function of cdk-modulith-core): its 404 when the caller has no person
export const personNotFoundBodySchema = z.object({ code: z.literal('person_not_found') });

// The 201 of POST /v1/organizations, and each item of GET /v1/people/me/organizations
export const organizationBodySchema = z.object({
  orgId: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  kind: z.string().min(1),
  kindDetails: z.record(z.string(), z.string()),
  timeZone: z.string().min(1),
}) satisfies z.ZodType<Organization>;

export const organizationListBodySchema = z.array(organizationBodySchema);

// GET /v1/organizations/categories, /v1/values and /v1/plans (catalog function of cdk-modulith-core)
export const categoryListBodySchema = z.array(
  z.object({
    code: z.string().min(1),
    name: z.string(),
    kinds: z.array(z.object({ code: z.string().min(1), name: z.string() })),
  })
) satisfies z.ZodType<Category[]>;

export const valueListBodySchema = z.array(
  z.object({
    code: z.string().min(1),
    name: z.string(),
    description: z.string(),
    categories: z.array(z.string()),
    kinds: z.array(z.string()),
    plans: z.array(z.string()),
  })
) satisfies z.ZodType<Value[]>;

export const planListBodySchema = z.array(
  z.object({
    code: z.string().min(1),
    name: z.string(),
    entitlements: z.object({
      maxPeople: z.number().int(),
      kudosCap: z.number().int(),
      maxValues: z.number().int(),
    }),
  })
) satisfies z.ZodType<Plan[]>;

// GET /v1/organizations/slugs/{slug}: suggestions only when TAKEN (0 to 3)
export const slugCheckBodySchema = z.object({
  status: z.enum(['AVAILABLE', 'TAKEN', 'RESERVED', 'RETIRED']),
  suggestions: z.array(z.string()).default([]),
});

// The organizations module's errors: { code, message }, and suggestions with slug_taken
export const errorBodySchema = z.object({
  code: z.string(),
  suggestions: z.array(z.string()).default([]),
});
