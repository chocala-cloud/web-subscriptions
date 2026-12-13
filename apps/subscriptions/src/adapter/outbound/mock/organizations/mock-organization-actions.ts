'use server';

import {
  type CreateOrganizationResult,
  isValidSlug,
  kindDetailFields,
  type OrganizationDraft,
  type SlugCheckResult,
} from '@repo/core/organizations';
import { z } from 'zod';
import { MOCK_CATEGORIES } from '../catalog/mock-catalog-client';
import { assertMockMode, waitMockLatency } from '../mock-mode';
import { readMockSessionId } from '../session/mock-session';
import { getMockStore, type MockUser } from '../store/mock-store';
import { MOCK_TAKEN_SLUGS, RESERVED_SLUGS } from './mock-slugs';

const CATEGORY_OF_KIND = new Map(
  MOCK_CATEGORIES.flatMap(({ code, kinds }) => kinds.map((kind) => [kind.code, code] as const))
);

// The input of a server action is untrusted: what CreateOrganization of cdk-modulith-core would refuse
const draftSchema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z.string(),
  kind: z.string().refine((kind) => CATEGORY_OF_KIND.has(kind)),
  kindDetails: z.record(z.string(), z.string()),
  timeZone: z.string().refine(isTimeZone),
});

function isTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone });
    return true;
  } catch {
    return false;
  }
}

function areDetailsValid(kind: string, details: Record<string, string>): boolean {
  const fields = new Map(kindDetailFields(kind).map((field) => [field.key, field]));
  return Object.entries(details).every(([key, answer]) => {
    const field = fields.get(key);
    if (field === undefined || answer.trim() === '') {
      return false;
    }
    return field.type === 'text'
      ? answer.length <= field.maxLength
      : field.options.includes(answer);
  });
}

function isTaken(slug: string, user: MockUser): boolean {
  return MOCK_TAKEN_SLUGS.includes(slug) || user.organizations.some((org) => org.slug === slug);
}

// The first free ones among -2 … -7, at most three
function suggestFor(slug: string, user: MockUser): string[] {
  return [2, 3, 4, 5, 6, 7]
    .map((n) => `${slug}-${n}`)
    .filter((candidate) => isValidSlug(candidate) && !isTaken(candidate, user))
    .slice(0, 3);
}

async function findSignedInUser(): Promise<{ sessionId: string; user: MockUser } | null> {
  const sessionId = await readMockSessionId();
  const user = sessionId === undefined ? null : getMockStore().find(sessionId);
  return sessionId === undefined || user === null ? null : { sessionId, user };
}

export async function checkMockSlug(slug: string): Promise<SlugCheckResult> {
  assertMockMode();
  await waitMockLatency();
  const signedIn = await findSignedInUser();
  if (signedIn === null) {
    return { status: 'unknown' };
  }
  if (!isValidSlug(slug)) {
    return { status: 'invalid' };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return { status: 'reserved' };
  }
  return isTaken(slug, signedIn.user)
    ? { status: 'taken', suggestions: suggestFor(slug, signedIn.user) }
    : { status: 'available' };
}

export async function createMockOrganization(
  draft: OrganizationDraft
): Promise<CreateOrganizationResult> {
  assertMockMode();
  await waitMockLatency();
  const parsed = draftSchema.safeParse(draft);
  if (!(parsed.success && areDetailsValid(parsed.data.kind, parsed.data.kindDetails))) {
    return { status: 'rejected' };
  }
  const { slug, kind } = parsed.data;
  if (!isValidSlug(slug)) {
    return { status: 'slug-invalid' };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return { status: 'slug-reserved' };
  }
  const signedIn = await findSignedInUser();
  if (signedIn === null) {
    return { status: 'unauthenticated' };
  }
  const { sessionId, user } = signedIn;
  if (user.person === null) {
    return { status: 'person-missing' };
  }
  // The API's idempotency: the same creator sending the same slug gets their organization back
  const existing = user.organizations.find((org) => org.slug === slug);
  if (existing !== undefined) {
    return { status: 'created', organization: existing };
  }
  if (user.organizations.length > 0) {
    return { status: 'limit-reached' };
  }
  if (isTaken(slug, user)) {
    return { status: 'slug-taken', suggestions: suggestFor(slug, user) };
  }
  const organization = {
    ...parsed.data,
    orgId: `mock-org-${slug}`,
    category: CATEGORY_OF_KIND.get(kind) ?? '',
  };
  getMockStore().saveOrganization(sessionId, organization);
  return { status: 'created', organization };
}
