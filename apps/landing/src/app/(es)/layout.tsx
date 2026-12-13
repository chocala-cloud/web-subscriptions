import type { ReactNode } from 'react';
import { RootDocument } from '@/components/root-document';
import { SITE_VIEWPORT, siteMetadata } from '@/lib/seo';

export const metadata = siteMetadata('es');
export const viewport = SITE_VIEWPORT;

export default function SpanishRootLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="es">{children}</RootDocument>;
}
