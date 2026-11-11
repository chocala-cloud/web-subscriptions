import { redirectToCurrentStep } from '@/adapter/inbound/next/require-access';
import { ONBOARDING_PATH } from '@/adapter/inbound/paths';

export default async function OnboardingPage() {
  await redirectToCurrentStep(ONBOARDING_PATH);
}
