import { requireOnboardingStep } from '@/adapter/inbound/next/require-access';
import { resolveLocale } from '@/adapter/inbound/next/resolve-locale';
import { listCountries } from '@/adapter/inbound/ui/countries';
import { type Currency, OrganizationForm } from '@/adapter/inbound/ui/organization-form';
import { OnboardingShell } from '@/components/onboarding-shell';
import { getDictionary } from '@/i18n/dictionaries';

function listCurrencies(locale: string): Currency[] {
  const names = new Intl.DisplayNames([locale], { type: 'currency' });
  return Intl.supportedValuesOf('currency').map((code) => ({ code, name: names.of(code) ?? code }));
}

export default async function OnboardingOrganizationPage() {
  await requireOnboardingStep('organization');
  const locale = await resolveLocale();
  const { organization } = getDictionary(locale);

  return (
    <OnboardingShell
      locale={locale}
      step="organization"
      title={organization.title}
      description={organization.description}
    >
      <OrganizationForm
        countries={listCountries(locale)}
        currencies={listCurrencies(locale)}
        texts={organization.form}
      />
    </OnboardingShell>
  );
}
