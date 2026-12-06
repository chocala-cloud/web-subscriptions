import type { ReactNode } from 'react';
import { RootDocument } from '@/components/root-document';
import { siteMetadata } from '@/lib/seo';

export const metadata = siteMetadata('es');

export default function SpanishRootLayout({ children }: { children: ReactNode }) {
  return <RootDocument locale="es">{children}</RootDocument>;
}
