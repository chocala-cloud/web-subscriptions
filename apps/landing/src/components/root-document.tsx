import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import { AnalyticsConsent } from '@repo/analytics';
import { Flex } from '@repo/ui';
import type { Locale } from '@repo/utils';
import type { ReactNode } from 'react';
import { Providers } from '@/app/providers';
import { SiteFooter } from '@/components/site-footer';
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
              cookieDomain={env.NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN}
              privacyHref={localePath(locale, '/privacy')}
              locale={locale}
            />
          )}
        </Providers>
      </body>
    </html>
  );
}
