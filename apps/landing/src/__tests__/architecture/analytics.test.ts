import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(import.meta.dirname, '../..');

const sources = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.tsx?$/.test(file) && !file.startsWith('__tests__'))
  .map((file) => ({ file, code: readFileSync(join(SRC, file), 'utf8') }));

const clientComponents = sources.filter(({ code }) => /^['"]use client['"];/.test(code));

describe('architecture: analytics', () => {
  it('reaches Clarity only through lib/clarity.ts', () => {
    expect(
      sources.filter(({ code }) => code.includes("from '@microsoft/clarity'")).map((s) => s.file)
    ).toEqual(['lib/clarity.ts']);
  });

  it('mounts the consent banner once, in the document every page shares', () => {
    expect(
      sources.filter(({ code }) => code.includes('<AnalyticsConsent')).map((s) => s.file)
    ).toEqual(['components/root-document.tsx']);
  });

  it('hands client components their texts and settings as props, never env or dictionaries', () => {
    expect(clientComponents.map(({ file }) => file)).toContain('components/analytics-consent.tsx');
    for (const { file, code } of clientComponents) {
      expect(code, file).not.toMatch(/from '@\/(lib\/env|i18n\/dictionaries)'/);
    }
  });
});
