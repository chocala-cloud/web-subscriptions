import { Flex } from '@repo/ui';
import type { Locale } from '@repo/utils';
import type { ReactNode } from 'react';
import { Providers } from '@/app/providers';
import { AnalyticsConsent } from '@/components/analytics-consent';
import { SiteFooter } from '@/components/site-footer';
import { getDictionary } from '@/i18n/dictionaries';
import { localePath } from '@/i18n/locale-path';
import { env } from '@/lib/env';

interface RootDocumentProps {
  locale: Locale;
  children: ReactNode;
}

// Without a Clarity project (local, DEV) there is no script, no banner and no preferences link
export function RootDocument({ locale, children }: RootDocumentProps) {
  const clarityProjectId = env.NEXT_PUBLIC_CLARITY_PROJECT_ID;

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <Providers>
          <Flex direction="column" minH="100vh" bg="bg.canvas">
            {children}
            <SiteFooter locale={locale} analytics={clarityProjectId !== undefined} />
          </Flex>
          {clarityProjectId && (
            <AnalyticsConsent
              clarityProjectId={clarityProjectId}
              privacyHref={localePath(locale, '/privacy')}
              texts={getDictionary(locale).consent}
            />
          )}
        </Providers>
      </body>
    </html>
  );
}
