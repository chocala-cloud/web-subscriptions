import { describe, expect, it, vi } from 'vitest';
import { homeStructuredData } from '@/lib/structured-data';

vi.mock('@/lib/env', async () => ({ env: (await import('../env')).testEnv }));

describe('homeStructuredData', () => {
  it('names the site and the brand behind it, with and without the accent (D6)', () => {
    expect(homeStructuredData()).toEqual({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': 'https://chocala.cloud/#website',
          name: 'Chócala',
          alternateName: 'Chocala',
          url: 'https://chocala.cloud/',
          inLanguage: ['es', 'en'],
          publisher: { '@id': 'https://chocala.cloud/#organization' },
        },
        {
          '@type': 'Organization',
          '@id': 'https://chocala.cloud/#organization',
          name: 'Chócala',
          alternateName: 'Chocala',
          url: 'https://chocala.cloud/',
          description: expect.stringMatching(/^La forma más fácil/),
        },
      ],
    });
  });

  it('claims no profiles or logo that do not exist yet (D13)', () => {
    for (const node of homeStructuredData()['@graph']) {
      expect(node).not.toHaveProperty('sameAs');
      expect(node).not.toHaveProperty('logo');
    }
  });
});
