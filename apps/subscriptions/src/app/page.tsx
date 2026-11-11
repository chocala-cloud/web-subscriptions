import { redirectToCurrentStep } from '@/adapter/inbound/next/require-access';
import { HOME_PATH } from '@/adapter/inbound/paths';

// Nobody gets past the onboarding until the organization API exists
export default async function SubscriptionsHomePage() {
  await redirectToCurrentStep(HOME_PATH);
}
