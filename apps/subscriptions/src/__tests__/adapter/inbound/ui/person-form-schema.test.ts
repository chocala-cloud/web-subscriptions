import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createPersonFormSchema } from '@/adapter/inbound/ui/person-form-schema';
import { getDictionary } from '@/i18n/dictionaries';

const personFormSchema = createPersonFormSchema(getDictionary('en').person.form.validation);

const form = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  nationality: 'GB',
};

const errorsOf = (input: unknown) => {
  const result = personFormSchema.safeParse(input);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
};

describe('createPersonFormSchema', () => {
  it('reads a complete form', () => {
    expect(personFormSchema.parse(form)).toEqual(form);
  });

  it('trims the text fields', () => {
    expect(
      personFormSchema.parse({ ...form, firstName: ' Ada ', email: ' ada@example.com ' })
    ).toMatchObject({ firstName: 'Ada', email: 'ada@example.com' });
  });

  it('leaves an empty last name out of the body, since CreatePerson rejects ""', () => {
    const body = (lastName: string | undefined) =>
      JSON.parse(JSON.stringify(personFormSchema.parse({ ...form, lastName })));

    expect(body('  ')).not.toHaveProperty('lastName');
    expect(body(undefined)).not.toHaveProperty('lastName');
  });

  it('explains each missing or wrong field', () => {
    expect(errorsOf({ firstName: ' ', email: 'ada', nationality: '' })).toEqual({
      firstName: ['Enter your first name'],
      email: ['Enter a valid email'],
      nationality: ['Choose your nationality'],
    });
  });

  it('caps the names at 100 characters', () => {
    expect(errorsOf({ ...form, firstName: 'a'.repeat(101), lastName: 'b'.repeat(101) })).toEqual({
      firstName: ['Use at most 100 characters'],
      lastName: ['Use at most 100 characters'],
    });
  });

  it('explains in the language of its messages', () => {
    const spanish = createPersonFormSchema(getDictionary('es').person.form.validation);
    const result = spanish.safeParse({ firstName: '', email: 'ada', nationality: '' });

    expect(result.success ? {} : z.flattenError(result.error).fieldErrors).toEqual({
      firstName: ['Ingresa tu nombre'],
      email: ['Ingresa un correo válido'],
      nationality: ['Elige tu nacionalidad'],
    });
  });

  it('accepts only ISO country codes as nationality', () => {
    expect(errorsOf({ ...form, nationality: 'EU' })).toHaveProperty('nationality');
    expect(errorsOf({ ...form, nationality: 'gb' })).toHaveProperty('nationality');
  });
});
