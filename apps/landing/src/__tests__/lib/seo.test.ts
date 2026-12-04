import { describe, expect, it } from 'vitest';
import { siteMetadata } from '@/lib/seo';

describe('siteMetadata', () => {
  it('titles and describes each language from its dictionary', () => {
    expect(siteMetadata('es')).toMatchObject({
      title: 'Chócala · Reconocimiento entre pares para equipos',
      description: expect.stringMatching(/^La forma más fácil/),
    });
    expect(siteMetadata('en')).toMatchObject({
      title: 'Chócala · Peer recognition for teams',
      description: expect.stringMatching(/^The easiest way/),
    });
  });
});
