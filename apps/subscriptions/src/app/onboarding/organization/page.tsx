import { requireOnboardingStep } from '@/adapter/inbound/next/require-access';
import { listCountries } from '@/adapter/inbound/ui/countries';
import { type Currency, OrganizationForm } from '@/adapter/inbound/ui/organization-form';
import { OnboardingShell } from '@/components/onboarding-shell';

function listCurrencies(locale: string): Currency[] {
  const names = new Intl.DisplayNames([locale], { type: 'currency' });
  return Intl.supportedValuesOf('currency').map((code) => ({ code, name: names.of(code) ?? code }));
}

export default async function OnboardingOrganizationPage() {
  await requireOnboardingStep('organization');

  return (
    <OnboardingShell
      step="organization"
      title="Your organization"
      description="Add the company your team works for. Your teammates will join it."
    >
      <OrganizationForm countries={listCountries('en')} currencies={listCurrencies('en')} />
    </OnboardingShell>
  );
}
