import { requireOnboardingStep } from '@/adapter/inbound/next/require-access';
import { resolveLocale } from '@/adapter/inbound/next/resolve-locale';
import { listCountries } from '@/adapter/inbound/ui/countries';
import { PersonForm } from '@/adapter/inbound/ui/person-form';
import { OnboardingShell } from '@/components/onboarding-shell';
import { getServerUseCases } from '@/composition/server';
import { getDictionary } from '@/i18n/dictionaries';

export default async function OnboardingPersonPage() {
  await requireOnboardingStep('person');
  const locale = await resolveLocale();
  const { person } = getDictionary(locale);
  const { email } = await (await getServerUseCases()).prefillPerson.handle();

  return (
    <OnboardingShell
      locale={locale}
      step="person"
      title={person.title}
      description={person.description}
    >
      <PersonForm
        defaultEmail={email}
        countries={listCountries(locale)}
        locale={locale}
        texts={person.form}
      />
    </OnboardingShell>
  );
}
