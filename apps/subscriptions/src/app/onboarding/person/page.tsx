import { HStack, VStack } from '@repo/ui';
import { requireOnboardingStep } from '@/adapter/inbound/next/require-access';
import { resolveLocale } from '@/adapter/inbound/next/resolve-locale';
import { listCountries, listPhonePrefixes } from '@/adapter/inbound/ui/countries';
import { PersonForm } from '@/adapter/inbound/ui/person-form';
import { OnboardingShell } from '@/components/onboarding-shell';
import { SignOut } from '@/components/sign-out';
import { getServerUseCases } from '@/composition/server';
import { getDictionary } from '@/i18n/dictionaries';

export default async function OnboardingPersonPage() {
  await requireOnboardingStep('person');
  const locale = await resolveLocale();
  const { person, header } = getDictionary(locale);
  const { email } = await (await getServerUseCases()).prefillPerson.handle();

  return (
    <OnboardingShell
      locale={locale}
      step="person"
      title={person.title}
      description={person.description}
    >
      {/* "Not you? Sign out" is a form of its own, so it sits below the person's, not inside it */}
      <VStack alignItems="stretch" gap={4}>
        <PersonForm
          defaultEmail={email}
          countries={listCountries(locale)}
          phonePrefixes={listPhonePrefixes(locale)}
          locale={locale}
          texts={person.form}
        />
        <HStack justifyContent="center" gap={1} fontSize="sm" color="fg.muted">
          <span>{person.notYou}</span>
          <SignOut label={header.signOut} inline />
        </HStack>
      </VStack>
    </OnboardingShell>
  );
}
