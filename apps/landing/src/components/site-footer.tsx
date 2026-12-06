import { HStack, Link } from '@repo/ui';
import type { Locale } from '@repo/utils';
import { CookiePreferencesButton } from '@/components/analytics-consent';
import { getDictionary } from '@/i18n/dictionaries';
import { localePath } from '@/i18n/locale-path';

interface SiteFooterProps {
  locale: Locale;
  analytics: boolean;
}

export function SiteFooter({ locale, analytics }: SiteFooterProps) {
  const { footer } = getDictionary(locale);

  return (
    <HStack as="footer" justifyContent="center" gap={6} pt={2} pb={6} px={4} fontSize="sm">
      <Link href={localePath(locale, '/privacy')} color="fg.muted">
        {footer.privacy}
      </Link>
      {analytics && <CookiePreferencesButton label={footer.cookiePreferences} />}
    </HStack>
  );
}
