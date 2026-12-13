import { BRAND_COLORS } from '@repo/ui/brand';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pageMetadata, SITE_VIEWPORT, siteMetadata } from '@/lib/seo';
import { resetTestEnv, testEnv } from '../env';

vi.mock('@/lib/env', async () => ({ env: (await import('../env')).testEnv }));

beforeEach(resetTestEnv);

describe('siteMetadata', () => {
  it('titles and describes each language from its dictionary', () => {
    expect(siteMetadata('es')).toMatchObject({
      title: {
        default: 'Chócala · Reconocimiento entre pares para equipos',
        template: '%s · Chócala',
      },
      description: expect.stringMatching(/^La forma más fácil/),
      applicationName: 'Chócala',
    });
    expect(siteMetadata('en')).toMatchObject({
      title: { default: 'Chócala · Peer recognition for teams' },
      description: expect.stringMatching(/^The easiest way/),
    });
  });

  it('resolves page paths against the canonical origin', () => {
    expect(siteMetadata('es').metadataBase).toEqual(new URL('https://chocala.cloud'));
  });

  it('asks for the large social preview', () => {
    expect(siteMetadata('en').twitter).toEqual({ card: 'summary_large_image' });
  });

  it('lets search engines index only where the flag says so', () => {
    expect(siteMetadata('es').robots).toEqual({ index: true, follow: true });

    testEnv.NEXT_PUBLIC_SEO_INDEXABLE = false;

    expect(siteMetadata('es').robots).toEqual({ index: false, follow: false });
  });
});

describe('pageMetadata', () => {
  it('declares the canonical and the whole hreflang set of a Spanish page', () => {
    expect(pageMetadata('es', { path: '/' }).alternates).toEqual({
      canonical: '/',
      languages: { es: '/', en: '/en', 'x-default': '/' },
    });
  });

  it('declares the same set from the English twin, with its own canonical', () => {
    expect(pageMetadata('en', { path: '/privacy' }).alternates).toEqual({
      canonical: '/en/privacy',
      languages: { es: '/privacy', en: '/en/privacy', 'x-default': '/privacy' },
    });
  });

  it('builds the whole Open Graph object, since Next merges metadata shallowly', () => {
    expect(pageMetadata('es', { path: '/' }).openGraph).toEqual({
      type: 'website',
      siteName: 'Chócala',
      locale: 'es_LA',
      alternateLocale: ['en_US'],
      url: '/',
      title: 'Chócala · Reconocimiento entre pares para equipos',
      description: expect.stringMatching(/En construcción\.$/),
    });
  });

  it('takes a page title and description over the site ones', () => {
    const metadata = pageMetadata('en', {
      path: '/pricing',
      title: 'Pricing',
      description: 'Plans for every team.',
    });

    expect(metadata).toMatchObject({
      title: 'Pricing',
      description: 'Plans for every team.',
      openGraph: { title: 'Pricing', description: 'Plans for every team.', locale: 'en_US' },
    });
  });

  it('leaves the title to the layout when the page has none', () => {
    expect(pageMetadata('en', { path: '/' })).not.toHaveProperty('title');
  });
});

describe('SITE_VIEWPORT', () => {
  it('tints the browser bar with the canvas colour', () => {
    expect(SITE_VIEWPORT).toEqual({ themeColor: BRAND_COLORS.canvas });
  });
});
