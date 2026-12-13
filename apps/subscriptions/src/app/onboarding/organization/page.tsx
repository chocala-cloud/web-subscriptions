import { requireOnboardingStep } from '@/adapter/inbound/next/require-access';
import { resolveLocale } from '@/adapter/inbound/next/resolve-locale';
import { OrganizationForm } from '@/adapter/inbound/ui/organization-form';
import { listTimeZones } from '@/adapter/inbound/ui/time-zones';
import { OnboardingShell } from '@/components/onboarding-shell';
import { getServerUseCases } from '@/composition/server';
import { getDictionary } from '@/i18n/dictionaries';

export default async function OnboardingOrganizationPage() {
  await requireOnboardingStep('organization');
  const locale = await resolveLocale();
  const { organization } = getDictionary(locale);
  const { categories, values, freePlan } = await (await getServerUseCases()).loadCatalog.handle();

  return (
    <OnboardingShell
      locale={locale}
      step="organization"
      title={organization.title}
      description={organization.description}
    >
      <OrganizationForm
        categories={categories}
        values={values}
        freePlan={freePlan}
        timeZones={listTimeZones()}
        texts={organization.form}
      />
    </OnboardingShell>
  );
}
