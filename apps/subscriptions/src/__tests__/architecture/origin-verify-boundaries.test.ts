import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Import rules over the source graph (ArchUnit-style): the secret and the AWS SDK stay on the server
const SRC = resolve(import.meta.dirname, '../..');
const ADAPTER = 'adapter/outbound/secretsmanager/origin-verify-secret.ts';
const SERVER_COMPOSITION = 'composition/server.ts';

interface Import {
  specifier: string;
  typeOnly: boolean;
}

const IMPORT = /(?:import|export)\s+(type\s+)?(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/g;

const sources = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.tsx?$/.test(file) && !file.startsWith('__tests__'))
  .sort();

const importsOf = (file: string): Import[] =>
  [...readFileSync(join(SRC, file), 'utf8').matchAll(IMPORT)].map(([, type, specifier = '']) => ({
    specifier,
    typeOnly: type !== undefined,
  }));

const resolveLocal = (from: string, specifier: string): string | undefined => {
  const base = specifier.startsWith('@/')
    ? join(SRC, specifier.slice(2))
    : specifier.startsWith('.')
      ? resolve(dirname(join(SRC, from)), specifier)
      : undefined;
  const found = base && ['.ts', '.tsx', '/index.ts'].map((ext) => base + ext).find(existsSync);
  return found && relative(SRC, found);
};

// What a module pulls in at runtime: `import type` is erased by the compiler
const runtimeClosure = (entry: string): Set<string> => {
  const seen = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const { specifier, typeOnly } of importsOf(file)) {
      const local = typeOnly ? undefined : resolveLocal(file, specifier);
      if (local) visit(local);
    }
  };
  visit(entry);
  return seen;
};

const importsSdk = (file: string) =>
  importsOf(file).some(({ specifier }) => specifier.startsWith('@aws-sdk/'));

describe('architecture: the origin-verify secret stays on the server', () => {
  it('sees the source graph it checks', () => {
    expect(sources).toEqual(expect.arrayContaining([ADAPTER, SERVER_COMPOSITION, 'middleware.ts']));
  });

  it('imports the AWS SDK only from the secretsmanager adapters', () => {
    expect(sources.filter(importsSdk)).toEqual([ADAPTER]);
  });

  it('marks the secretsmanager adapters server-only', () => {
    for (const file of sources.filter((file) =>
      file.startsWith('adapter/outbound/secretsmanager')
    )) {
      expect(importsOf(file)[0]?.specifier, file).toBe('server-only');
    }
  });

  it('wires the secret reader only in the server composition root', () => {
    const runtimeImporters = sources.filter((file) =>
      importsOf(file).some(
        ({ specifier, typeOnly }) => !typeOnly && resolveLocal(file, specifier) === ADAPTER
      )
    );

    expect(runtimeImporters).toEqual([SERVER_COMPOSITION]);
  });

  it('keeps the edge middleware away from the reader and the SDK', () => {
    const reached = [...runtimeClosure('middleware.ts')];

    expect(reached).not.toContain(ADAPTER);
    expect(reached).not.toContain(SERVER_COMPOSITION);
    expect(reached.filter(importsSdk)).toEqual([]);
  });

  it('keeps client components, which ship to the browser, away from the reader and the SDK', () => {
    const clientComponents = sources.filter((file) =>
      /^['"]use client['"]/.test(readFileSync(join(SRC, file), 'utf8'))
    );
    expect(clientComponents.length).toBeGreaterThan(0);

    for (const component of clientComponents) {
      const reached = [...runtimeClosure(component)];
      expect(reached, component).not.toContain(ADAPTER);
      expect(reached.filter(importsSdk), component).toEqual([]);
    }
  });
});
