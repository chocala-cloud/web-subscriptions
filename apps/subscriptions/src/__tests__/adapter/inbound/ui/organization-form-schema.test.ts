import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  createOrganizationFormSchema,
  normalizeSlugInput,
} from '@/adapter/inbound/ui/organization-form-schema';
import { getDictionary } from '@/i18n/dictionaries';

const texts = getDictionary('en').organization.form;
const schemaFor = (kind: string) => createOrganizationFormSchema(texts, kind);

const form = {
  name: ' Los   Pumas ',
  slug: 'los-pumas',
  kind: 'SPORTS_TEAM',
  timeZone: 'Europe/Madrid',
  kindDetails: {} as Record<string, string>,
};

const errorsOf = (input: typeof form) => {
  const result = schemaFor(input.kind).safeParse(input);
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map(({ path, message }) => [path.join('.'), message]));
};

describe('createOrganizationFormSchema', () => {
  it('reads a complete form, the name trimmed and with single spaces', () => {
    expect(schemaFor('SPORTS_TEAM').parse(form)).toEqual({ ...form, name: 'Los Pumas' });
  });

  it('explains each missing field', () => {
    const result = schemaFor('').safeParse({
      name: ' ',
      slug: '',
      kind: '',
      timeZone: '',
      kindDetails: {},
    });

    expect(result.success ? {} : z.flattenError(result.error).fieldErrors).toEqual({
      name: ['Give your organization a name.'],
      slug: ['Enter a web address.'],
      kind: ['Choose what your group is about.'],
      timeZone: ['Choose a time zone.'],
    });
  });

  it('applies the slug rules', () => {
    expect(errorsOf({ ...form, slug: 'Los Pumas' })).toEqual({
      slug: 'Use 3 to 39 lower-case letters and numbers, with single hyphens between them.',
    });
  });

  it('asks the name for 2 to 60 characters', () => {
    expect(errorsOf({ ...form, name: 'L' })).toEqual({ name: 'Use at least 2 characters.' });
    expect(errorsOf({ ...form, name: 'a'.repeat(61) })).toEqual({
      name: 'Use at most 60 characters.',
    });
    expect(errorsOf({ ...form, name: 'a'.repeat(60) })).toEqual({});
  });

  it.each(['we??..--1-/', 'Los_Pumas', 'Los Pumas 🐆'])('refuses the name %s', (name) => {
    expect(errorsOf({ ...form, name })).toEqual({
      name: "Use letters and numbers, with spaces and . , & ' - ( ) between them.",
    });
  });

  it('keeps only the answers of the kind picked, with single spaces', () => {
    const parsed = schemaFor('COMPANY').parse({
      ...form,
      kind: 'COMPANY',
      kindDetails: { company: '  Acme   Inc. ', size: 'FROM_1_TO_10', sport: 'Rugby' },
    });

    expect(parsed.kindDetails).toEqual({ company: 'Acme Inc.', size: 'FROM_1_TO_10' });
  });

  it('leaves blank answers out, since the API refuses ""', () => {
    const parsed = schemaFor('COMPANY').parse({
      ...form,
      kind: 'COMPANY',
      kindDetails: { company: '   ', size: '' },
    });

    expect(parsed.kindDetails).toEqual({});
  });

  it('checks each answer against its question, keyed by it', () => {
    expect(errorsOf({ ...form, kind: 'COMPANY', kindDetails: { company: 'A' } })).toEqual({
      'kindDetails.company': 'Use at least 2 characters.',
    });
    expect(errorsOf({ ...form, kindDetails: { sport: 'r'.repeat(61) } })).toEqual({
      'kindDetails.sport': 'Use at most 60 characters.',
    });
    expect(errorsOf({ ...form, kindDetails: { sport: 'Rugby/Fútbol' } })).toEqual({
      'kindDetails.sport': "Use letters and numbers, with spaces and . , & ' - ( ) between them.",
    });
  });

  it('reads the free-text answer as a sentence', () => {
    const other = { ...form, kind: 'OTHER' };

    expect(errorsOf({ ...other, kindDetails: { description: '¿Qué nos une? ¡El café!' } })).toEqual(
      {}
    );
    expect(errorsOf({ ...other, kindDetails: { description: 'Café 😀' } })).toEqual({
      'kindDetails.description': 'Use letters, numbers and punctuation, with no symbols or emoji.',
    });
  });

  it('explains in the language of its texts', () => {
    const spanish = createOrganizationFormSchema(
      getDictionary('es').organization.form,
      'SPORTS_TEAM'
    );
    const result = spanish.safeParse({ ...form, name: 'L', kindDetails: { sport: 'R' } });

    expect(result.success ? {} : result.error.issues.map(({ message }) => message)).toEqual([
      'Usa al menos 2 caracteres.',
      'Usa al menos 2 caracteres.',
    ]);
  });
});

describe('normalizeSlugInput', () => {
  it('lower-cases what the person types and reads a space as a hyphen', () => {
    expect(normalizeSlugInput('Los Pumas')).toBe('los-pumas');
  });
});
