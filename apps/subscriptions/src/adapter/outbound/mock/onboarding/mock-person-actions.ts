'use server';

import { COUNTRY_CODES, type CreatePersonResult, type PersonDetails } from '@repo/core/onboarding';
import { z } from 'zod';
import { assertMockMode, waitMockLatency } from '../mock-mode';
import { readMockSessionId } from '../session/mock-session';
import { getMockStore } from '../store/mock-store';

// The input of a server action is untrusted: what CreatePerson of cdk-modulith-core would refuse
const personSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100).optional(),
  email: z.email(),
  nationality: z.enum(COUNTRY_CODES),
  phone: z
    .object({
      prefix: z.string().regex(/^\+[0-9]{1,4}$/),
      number: z.string().regex(/^[0-9]{4,15}$/),
    })
    .optional(),
  locale: z.string().regex(/^[a-z]{2,3}(-([A-Z]{2}|[0-9]{3}))?$/),
}) satisfies z.ZodType<PersonDetails>;

export async function createMockPerson(details: PersonDetails): Promise<CreatePersonResult> {
  assertMockMode();
  await waitMockLatency();
  const parsed = personSchema.safeParse(details);
  if (!parsed.success) {
    return 'rejected';
  }
  const sessionId = await readMockSessionId();
  if (sessionId === undefined || !getMockStore().savePerson(sessionId, parsed.data)) {
    return 'unauthenticated';
  }
  return 'created';
}
