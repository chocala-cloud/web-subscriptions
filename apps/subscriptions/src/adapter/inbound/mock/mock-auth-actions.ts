'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { assertMockMode, waitMockLatency } from '@/adapter/outbound/mock/mock-mode';
import {
  MOCK_SESSION_COOKIE,
  MOCK_SESSION_COOKIE_OPTIONS,
} from '@/adapter/outbound/mock/session/mock-session';
import { getMockStore } from '@/adapter/outbound/mock/store/mock-store';
import { seedMockUser } from '@/adapter/outbound/mock/store/seed';
import { env } from '@/config/env';
import type { SignInMockState } from './sign-in-mock-state';

const HOME = '/';

export async function signInMock(
  _state: SignInMockState,
  form: FormData
): Promise<SignInMockState> {
  assertMockMode();
  await waitMockLatency();
  const email = String(form.get('email') ?? '')
    .trim()
    .toLowerCase();
  if (
    email !== env.MOCK_USER_EMAIL.toLowerCase() ||
    form.get('password') !== env.MOCK_USER_PASSWORD
  ) {
    return { error: 'Wrong email or password.' };
  }

  const user = seedMockUser({ email: env.MOCK_USER_EMAIL, hasPerson: env.MOCK_USER_HAS_PERSON });
  const sessionId = getMockStore().open(user);
  (await cookies()).set(MOCK_SESSION_COOKIE, sessionId, MOCK_SESSION_COOKIE_OPTIONS);
  redirect(toSameOriginPath(form.get('returnTo')));
}

export async function signOutMock(): Promise<void> {
  assertMockMode();
  const jar = await cookies();
  const sessionId = jar.get(MOCK_SESSION_COOKIE)?.value;
  if (sessionId !== undefined) {
    getMockStore().close(sessionId);
  }
  jar.delete(MOCK_SESSION_COOKIE);
  redirect(env.NEXT_PUBLIC_LANDING_URL);
}

// The BFF's rule for returnTo: a path on this origin, or home
function toSameOriginPath(returnTo: FormDataEntryValue | null): string {
  if (typeof returnTo !== 'string' || !returnTo.startsWith('/') || returnTo.startsWith('//')) {
    return HOME;
  }
  return returnTo;
}
