import { requireOnboardingStep } from '@/adapter/inbound/next/require-access';
import { listCountries } from '@/adapter/inbound/ui/countries';
import { PersonForm } from '@/adapter/inbound/ui/person-form';
import { OnboardingShell } from '@/components/onboarding-shell';
import { getServerUseCases } from '@/composition/server';

export default async function OnboardingPersonPage() {
  await requireOnboardingStep('person');
  const { email } = await (await getServerUseCases()).prefillPerson.handle();

  return (
    <OnboardingShell
      step="person"
      title="Your details"
      description="Tell us who you are. Next, you will set up your organization."
    >
      <PersonForm defaultEmail={email} countries={listCountries('en')} />
    </OnboardingShell>
  );
}
