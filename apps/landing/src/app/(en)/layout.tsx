import type { ReactNode } from 'react';
import { RootDocument } from '@/components/root-document';
import { siteMetadata } from '@/lib/seo';

export const metadata = siteMetadata('en');

export default function EnglishRootLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
