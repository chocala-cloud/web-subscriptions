import { describe, expect, it } from 'vitest';
import { clientComponents, importsOf, read, runtimeClosure, sources } from './source-graph';

// The language is resolved once on the server; the browser only gets it, and its texts, as props
const RESOLVER = 'adapter/inbound/next/resolve-locale.ts';
const isDictionary = (file: string) => file.startsWith('i18n/dictionaries/');

describe('architecture: the language is resolved on the server', () => {
  it('sees the source graph it checks', () => {
    expect(sources).toEqual(
      expect.arrayContaining([RESOLVER, 'i18n/dictionaries/index.ts', 'middleware.ts'])
    );
  });

  it('marks the resolver server-only', () => {
    expect(importsOf(RESOLVER)[0]?.specifier).toBe('server-only');
  });

  it('keeps client components on props: they load neither the resolver nor a dictionary', () => {
    const components = clientComponents();
    expect(components.length).toBeGreaterThan(0);

    for (const component of components) {
      const reached = [...runtimeClosure(component)];
      expect(reached, component).not.toContain(RESOLVER);
      expect(reached.filter(isDictionary), component).toEqual([]);
    }
  });

  it('keeps the edge middleware away from the resolver', () => {
    expect([...runtimeClosure('middleware.ts')]).not.toContain(RESOLVER);
  });

  it('lets no page or component pick a language of its own', () => {
    const fixed = /(getDictionary|listCountries|listPhonePrefixes)\(\s*['"]|lang=["']/;
    const offenders = sources.filter(
      (file) => /^(app|components|adapter\/inbound\/ui)\//.test(file) && fixed.test(read(file))
    );

    expect(offenders).toEqual([]);
  });
});
