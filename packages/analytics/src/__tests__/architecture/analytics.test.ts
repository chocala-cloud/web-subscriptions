import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../../../../..');
const CLARITY = 'packages/analytics/src/clarity.ts';

// The source of every app and package, tests left out
const sources = ['apps', 'packages']
  .flatMap((group) =>
    readdirSync(join(ROOT, group)).map((workspace) => join(group, workspace, 'src'))
  )
  .flatMap((src) => {
    try {
      return readdirSync(join(ROOT, src), { recursive: true, encoding: 'utf8' }).map((file) =>
        join(src, file)
      );
    } catch {
      return [];
    }
  })
  .filter((file) => /\.tsx?$/.test(file) && !file.includes('__tests__'))
  .map((file) => ({ file, code: readFileSync(join(ROOT, file), 'utf8') }));

describe('architecture: Clarity measures behaviour, never people (D1)', () => {
  it('sees the source of both apps', () => {
    const files = sources.map(({ file }) => file);

    expect(files).toContain(CLARITY);
    expect(files.some((file) => file.startsWith('apps/landing/src/'))).toBe(true);
    expect(files.some((file) => file.startsWith('apps/subscriptions/src/'))).toBe(true);
  });

  it('reaches Clarity only through packages/analytics/src/clarity.ts', () => {
    expect(
      sources.filter(({ code }) => code.includes("from '@microsoft/clarity'")).map((s) => s.file)
    ).toEqual([CLARITY]);
  });

  it('never tags or identifies anyone, nor calls the global clarity() queue', () => {
    const offenders = sources.filter(({ code }) =>
      /\b(identify|setTag)\s*\(|window\.clarity|\bclarity\s*\(\s*['"]/.test(code)
    );

    expect(offenders.map(({ file }) => file)).toEqual([]);
  });
});
