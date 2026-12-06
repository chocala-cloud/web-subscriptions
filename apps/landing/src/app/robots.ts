import type { MetadataRoute } from 'next';
import { env } from '@/lib/env';

// Every crawler is welcome in PROD, AI ones included (D4); DEV and local stay out
export default function robots(): MetadataRoute.Robots {
  if (!env.NEXT_PUBLIC_SEO_INDEXABLE) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: new URL('/sitemap.xml', env.NEXT_PUBLIC_SITE_URL).toString(),
  };
}
