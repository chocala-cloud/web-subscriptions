import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Rules over the route tree: one URL per language, each with its own root layout and <html lang>
const APP = resolve(import.meta.dirname, '../../app');
const GROUPS = { es: '(es)', en: '(en)/en' } as const;

const pagesUnder = (dir: string): string[] =>
  readdirSync(join(APP, dir), { recursive: true, encoding: 'utf8' })
    .filter((file) => /(^|\/)page\.tsx$/.test(file))
    .sort();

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
