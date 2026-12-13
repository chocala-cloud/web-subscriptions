import 'server-only';
import type { OnboardingStep, ResolveAccessOutputValue } from '@repo/core/onboarding';
import { buildLoginPath } from '@repo/utils';
import { redirect } from 'next/navigation';
import {
  ONBOARDING_DONE_PATH,
  ONBOARDING_ORGANIZATION_PATH,
  ONBOARDING_PERSON_PATH,
} from '@/adapter/inbound/paths';
import { getServerUseCases } from '@/composition/server';
import { env } from '@/config/env';

const STEP_PATHS: Record<OnboardingStep, string> = {
  person: ONBOARDING_PERSON_PATH,
  organization: ONBOARDING_ORGANIZATION_PATH,
  done: ONBOARDING_DONE_PATH,
};

export type AccessAt<S extends OnboardingStep> = Extract<ResolveAccessOutputValue, { step: S }>;

async function resolveAccess() {
  return (await getServerUseCases()).resolveAccess.handle();
}

// Lets the session through only on the page's steps, the first being the page's own, and hands
// the page what the step resolved
export async function requireOnboardingStep<S extends OnboardingStep>(
  page: S,
  ...alsoAllowed: S[]
): Promise<AccessAt<S>> {
  const access = await resolveAccess();
  if (access.step === 'login') {
    redirect(buildLoginPath(STEP_PATHS[page], { mock: env.NEXT_PUBLIC_MOCK_MODE }));
  }
  const allowed: OnboardingStep[] = [page, ...alsoAllowed];
  if (!allowed.includes(access.step)) {
    redirect(STEP_PATHS[access.step]);
  }
  return access as AccessAt<S>;
}

export async function redirectToCurrentStep(returnTo: string): Promise<never> {
  const access = await resolveAccess();
  redirect(
    access.step === 'login'
      ? buildLoginPath(returnTo, { mock: env.NEXT_PUBLIC_MOCK_MODE })
      : STEP_PATHS[access.step]
  );
}
