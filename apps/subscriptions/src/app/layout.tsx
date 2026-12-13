import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import { AnalyticsConsent } from '@repo/analytics';
import { BRAND_COLORS } from '@repo/ui/brand';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { resolveLocale } from '@/adapter/inbound/next/resolve-locale';
import { landingPrivacyUrl } from '@/adapter/inbound/paths';
import { env } from '@/config/env';
import { publicEnv } from '@/config/public-env';
import { getDictionary } from '@/i18n/dictionaries';
import { Providers } from './providers';

export const viewport: Viewport = { themeColor: BRAND_COLORS.canvas };

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = getDictionary(await resolveLocale());
  return {
    title: meta.title,
    description: meta.description,
    robots: { index: false, follow: false },
  };
}

interface RootLayoutProps {
  children: ReactNode;
}

// Without a Clarity project (local, DEV) there is no script and no banner
export default async function RootLayout({ children }: RootLayoutProps) {
  const locale = await resolveLocale();
  const clarityProjectId = publicEnv.NEXT_PUBLIC_CLARITY_PROJECT_ID;

  return (
    <html lang={locale} suppressHydrationWarning>
      {/* Behaviour only (D4): Clarity masks every text of the app in the browser, whatever its dashboard says */}
      <body data-clarity-mask="True">
        <Providers>
          {children}
          {clarityProjectId && (
            <AnalyticsConsent
              clarityProjectId={clarityProjectId}
              cookieDomain={publicEnv.NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN}
              privacyHref={landingPrivacyUrl(env.NEXT_PUBLIC_LANDING_URL, locale)}
              locale={locale}
            />
          )}
        </Providers>
      </body>
    </html>
  );
}
