import { requireOnboardingStep } from '@/adapter/inbound/next/require-access';
import { resolveLocale } from '@/adapter/inbound/next/resolve-locale';
import { OnboardingDone } from '@/adapter/inbound/ui/onboarding-done';
import { OnboardingShell } from '@/components/onboarding-shell';
import { getDictionary } from '@/i18n/dictionaries';

// Right after the creation the list may not have the organization yet (its index lags the write):
// the organization step is let through here, and the screen shows what the creation answered
export default async function OnboardingDonePage() {
  const access = await requireOnboardingStep('done', 'organization');
  const locale = await resolveLocale();
  const { done } = getDictionary(locale);

  return (
    <OnboardingShell locale={locale} step="done">
      <OnboardingDone
        firstName={access.person.firstName}
        organization={access.step === 'done' ? access.organization : null}
        texts={done}
      />
    </OnboardingShell>
  );
}
