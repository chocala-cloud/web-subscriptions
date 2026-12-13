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
  phonePrefix: 'ES',
  phoneNumber: '612345678',
};

const details = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  nationality: 'GB',
  phone: { prefix: '+34', number: '612345678' },
};

const errorsOf = (input: unknown): Partial<Record<string, string[]>> => {
  const result = personFormSchema.safeParse(input);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
};

describe('createPersonFormSchema', () => {
  it('reads a complete form into the details, the phone with its prefix', () => {
    expect(personFormSchema.parse(form)).toEqual(details);
  });

  it('trims the text fields and leaves single spaces in the names', () => {
    expect(
      personFormSchema.parse({
        ...form,
        firstName: ' Ada   María ',
        lastName: ' King  Lovelace ',
        email: ' ada@example.com ',
      })
    ).toMatchObject({
      firstName: 'Ada María',
      lastName: 'King Lovelace',
      email: 'ada@example.com',
    });
  });

  it('leaves an empty last name out of the body, since CreatePerson rejects ""', () => {
    const body = (lastName: string | undefined) =>
      JSON.parse(JSON.stringify(personFormSchema.parse({ ...form, lastName })));

    expect(body('  ')).not.toHaveProperty('lastName');
    expect(body(undefined)).not.toHaveProperty('lastName');
  });

  it.each([
    ['612 34 56 78', '612345678'],
    ['(612) 345-678', '612345678'],
    ['612.345.678', '612345678'],
  ])('keeps only the digits of %s, as the API takes them', (typed, number) => {
    expect(personFormSchema.parse({ ...form, phoneNumber: typed }).phone.number).toBe(number);
  });

  it('dials the prefix of the country picked', () => {
    expect(personFormSchema.parse({ ...form, phonePrefix: 'CL' }).phone.prefix).toBe('+56');
  });

  it('explains each missing or wrong field', () => {
    expect(
      errorsOf({
        firstName: ' ',
        email: 'ada',
        nationality: '',
        phonePrefix: 'ES',
        phoneNumber: '',
      })
    ).toEqual({
      firstName: ['Enter your first name'],
      email: ['Enter a valid email'],
      nationality: ['Choose your nationality'],
      phoneNumber: ['Enter your phone number'],
    });
  });

  it.each([
    ['too short', '123'],
    ['too long', '1234567890123456'],
    ['letters', '612abc678'],
    ['its own prefix', '+34612345678'],
  ])('refuses a phone number %s', (_case, phoneNumber) => {
    expect(errorsOf({ ...form, phoneNumber })).toEqual({ phoneNumber: ['Use 4 to 15 digits'] });
  });

  it('refuses a prefix that is no country', () => {
    expect(errorsOf({ ...form, phonePrefix: 'EU' })).toHaveProperty('phonePrefix');
  });

  it('caps the names at 50 characters', () => {
    expect(errorsOf({ ...form, firstName: 'a'.repeat(51), lastName: 'b'.repeat(51) })).toEqual({
      firstName: ['Use at most 50 characters'],
      lastName: ['Use at most 50 characters'],
    });
    expect(errorsOf({ ...form, firstName: 'a'.repeat(50) })).toEqual({});
  });

  it.each(['Ana2', 'Ana_', '??..--/', 'Andy 😀'])('refuses %s as a name', (name) => {
    expect(errorsOf({ ...form, firstName: name, lastName: name })).toEqual({
      firstName: ['Use letters, with spaces, hyphens, apostrophes or dots between them'],
      lastName: ['Use letters, with spaces, hyphens, apostrophes or dots between them'],
    });
  });

  it('refuses an email longer than 254 characters', () => {
    expect(errorsOf({ ...form, email: `${'a'.repeat(250)}@example.com` })).toEqual({
      email: ['Enter a valid email'],
    });
  });

  it('explains in the language of its messages', () => {
    const spanish = createPersonFormSchema(getDictionary('es').person.form.validation);
    const result = spanish.safeParse({ ...form, firstName: '', email: 'ada', phoneNumber: '1' });

    expect(result.success ? {} : z.flattenError(result.error).fieldErrors).toEqual({
      firstName: ['Ingresa tu nombre'],
      email: ['Ingresa un correo válido'],
      phoneNumber: ['Usa de 4 a 15 dígitos'],
    });
  });

  it('accepts only ISO country codes as nationality', () => {
    expect(errorsOf({ ...form, nationality: 'EU' })).toHaveProperty('nationality');
    expect(errorsOf({ ...form, nationality: 'gb' })).toHaveProperty('nationality');
  });
});
