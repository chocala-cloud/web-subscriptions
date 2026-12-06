import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

// The import graph of src/ for the architecture rules (ArchUnit-style), tests left out
export const SRC = resolve(import.meta.dirname, '../..');

export interface Import {
  specifier: string;
  typeOnly: boolean;
}

const IMPORT = /(?:import|export)\s+(type\s+)?(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/g;

export const sources = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.tsx?$/.test(file) && !file.startsWith('__tests__'))
  .sort();

export const read = (file: string): string => readFileSync(join(SRC, file), 'utf8');

export const importsOf = (file: string): Import[] =>
  [...read(file).matchAll(IMPORT)].map(([, type, specifier = '']) => ({
    specifier,
    typeOnly: type !== undefined,
  }));

export const resolveLocal = (from: string, specifier: string): string | undefined => {
  const base = specifier.startsWith('@/')
    ? join(SRC, specifier.slice(2))
    : specifier.startsWith('.')
      ? resolve(dirname(join(SRC, from)), specifier)
      : undefined;
  const found = base && ['.ts', '.tsx', '/index.ts'].map((ext) => base + ext).find(existsSync);
  return found && relative(SRC, found);
};

// What a module pulls in at runtime: `import type` is erased by the compiler
export const runtimeClosure = (entry: string): Set<string> => {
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

export const clientComponents = (): string[] =>
  sources.filter((file) => /^['"]use client['"]/.test(read(file)));
