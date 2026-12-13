import type { ReactNode } from 'react';
import { RootDocument } from '@/components/root-document';
import { SITE_VIEWPORT, siteMetadata } from '@/lib/seo';

export const metadata = siteMetadata('en');
export const viewport = SITE_VIEWPORT;

export default function EnglishRootLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
