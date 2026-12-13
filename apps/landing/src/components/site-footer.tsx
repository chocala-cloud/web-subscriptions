import { ANALYTICS_TEXTS, CookiePreferencesButton } from '@repo/analytics';
import { HStack, Link } from '@repo/ui';
import type { Locale } from '@repo/utils';
import { localePath } from '@/i18n/locale-path';

interface SiteFooterProps {
  locale: Locale;
  analytics: boolean;
}

export function SiteFooter({ locale, analytics }: SiteFooterProps) {
  return (
    <HStack as="footer" justifyContent="center" gap={6} pt={2} pb={6} px={4} fontSize="sm">
      <Link href={localePath(locale, '/privacy')} color="fg.muted">
        {ANALYTICS_TEXTS[locale].privacyPolicy}
      </Link>
      {analytics && <CookiePreferencesButton locale={locale} />}
    </HStack>
  );
}
