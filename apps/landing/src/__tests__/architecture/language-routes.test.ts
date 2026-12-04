import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_PATHS } from '@/lib/site';

// Rules over the route tree: one URL per language, each with its own root layout and <html lang>
const APP = resolve(import.meta.dirname, '../../app');
const GROUPS = { es: '(es)', en: '(en)/en' } as const;

const pagesUnder = (dir: string): string[] =>
  readdirSync(join(APP, dir), { recursive: true, encoding: 'utf8' })
    .filter((file) => /(^|\/)page\.tsx$/.test(file))
    .sort();

// privacy/page.tsx → /privacy
const slugOf = (page: string) => `/${page.replace(/\/?page\.tsx$/, '')}`;

const layouts = readdirSync(APP, { recursive: true, encoding: 'utf8' }).filter((file) =>
  /(^|\/)layout\.tsx$/.test(file)
);

describe('architecture: the landing has one route tree per language', () => {
  it('has no shared root layout, so each language group renders its own <html>', () => {
    expect(existsSync(join(APP, 'layout.tsx'))).toBe(false);
    expect(readdirSync(APP).filter((entry) => entry.startsWith('('))).toEqual(['(en)', '(es)']);
  });

  it.each([
    ['(es)', 'es'],
    ['(en)', 'en'],
  ])('roots %s in a layout whose document says lang="%s"', (group, locale) => {
    const layout = readFileSync(join(APP, group, 'layout.tsx'), 'utf8');

    expect(layout).toContain(`<RootDocument locale="${locale}">`);
    expect(layout).toContain(`siteMetadata('${locale}')`);
  });

  it('serves every page in both languages, under the same slug', () => {
    const spanish = pagesUnder(GROUPS.es);

    expect(spanish.length).toBeGreaterThan(0);
    expect(pagesUnder(GROUPS.en)).toEqual(spanish);
  });
});

describe('architecture: every page carries its own SEO', () => {
  it.each(Object.entries(GROUPS))(
    'declares canonical and hreflang on each %s page, for its own slug',
    (locale, dir) => {
      for (const page of pagesUnder(dir)) {
        expect(readFileSync(join(APP, dir, page), 'utf8'), page).toContain(
          `export const metadata = pageMetadata('${locale}', { path: '${slugOf(page)}'`
        );
      }
    }
  );

  it('keeps canonical and hreflang out of the layouts, which every page would inherit (C5)', () => {
    expect(layouts.length).toBeGreaterThan(0);
    for (const layout of layouts) {
      const source = readFileSync(join(APP, layout), 'utf8');
      expect(source, layout).not.toMatch(/pageMetadata|alternates/);
    }
  });

  it('lists every page in the sitemap', () => {
    expect([...SITE_PATHS].sort()).toEqual(pagesUnder(GROUPS.es).map(slugOf).sort());
  });
});
