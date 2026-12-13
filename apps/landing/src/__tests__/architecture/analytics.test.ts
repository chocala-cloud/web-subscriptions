import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(import.meta.dirname, '../..');

const sources = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.tsx?$/.test(file) && !file.startsWith('__tests__'))
  .map((file) => ({ file, code: readFileSync(join(SRC, file), 'utf8') }));

const clientComponents = sources.filter(({ code }) => /^['"]use client['"];/.test(code));

describe('architecture: analytics', () => {
  it('mounts the shared consent banner once, in the document every page shares', () => {
    expect(
      sources.filter(({ code }) => code.includes('<AnalyticsConsent')).map((s) => s.file)
    ).toEqual(['components/root-document.tsx']);
    expect(sources.find(({ file }) => file === 'components/root-document.tsx')?.code).toContain(
      "import { AnalyticsConsent } from '@repo/analytics';"
    );
  });

  it('hands client components their texts and settings as props, never env or dictionaries', () => {
    expect(clientComponents.length).toBeGreaterThan(0);
    for (const { file, code } of clientComponents) {
      expect(code, file).not.toMatch(/from '@\/(lib\/env|i18n\/dictionaries)'/);
    }
  });
});
