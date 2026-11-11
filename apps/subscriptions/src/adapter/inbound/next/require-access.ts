import 'server-only';
import type { OnboardingStep } from '@repo/core/session';
import { buildLoginPath } from '@repo/utils';
import { redirect } from 'next/navigation';
import { ONBOARDING_ORGANIZATION_PATH, ONBOARDING_PERSON_PATH } from '@/adapter/inbound/paths';
import { getServerUseCases } from '@/composition/server';

const STEP_PATHS: Record<OnboardingStep, string> = {
  person: ONBOARDING_PERSON_PATH,
  organization: ONBOARDING_ORGANIZATION_PATH,
};

async function resolveAccess() {
  return (await getServerUseCases()).resolveAccess.handle();
}

export async function requireOnboardingStep(step: OnboardingStep): Promise<void> {
  const access = await resolveAccess();
  if (access.step === 'login') {
    redirect(buildLoginPath(STEP_PATHS[step]));
  }
  if (access.step !== step) {
    redirect(STEP_PATHS[access.step]);
  }
}

export async function redirectToCurrentStep(returnTo: string): Promise<never> {
  const access = await resolveAccess();
  redirect(access.step === 'login' ? buildLoginPath(returnTo) : STEP_PATHS[access.step]);
}
