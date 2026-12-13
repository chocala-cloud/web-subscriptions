import { ANALYTICS_TEXTS, CookiePreferencesButton } from '@repo/analytics';
import { HStack, Link } from '@repo/ui';
import type { Locale } from '@repo/utils';
import { landingPrivacyUrl } from '@/adapter/inbound/paths';
import { env } from '@/config/env';
import { publicEnv } from '@/config/public-env';

export interface AppFooterProps {
  locale: Locale;
}

// As the landing's: the policy always, the cookie preferences only where Clarity measures
export function AppFooter({ locale }: AppFooterProps) {
  return (
    <HStack as="footer" justifyContent="center" gap={6} pb={6} px={4} fontSize="sm">
      <Link href={landingPrivacyUrl(env.NEXT_PUBLIC_LANDING_URL, locale)} color="fg.muted">
        {ANALYTICS_TEXTS[locale].privacyPolicy}
      </Link>
      {publicEnv.NEXT_PUBLIC_CLARITY_PROJECT_ID && <CookiePreferencesButton locale={locale} />}
    </HStack>
  );
}
