import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { resolveLocale } from '@/adapter/inbound/next/resolve-locale';
import { getDictionary } from '@/i18n/dictionaries';
import { Providers } from './providers';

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

export default async function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang={await resolveLocale()} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
