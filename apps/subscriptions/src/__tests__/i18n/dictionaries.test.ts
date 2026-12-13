import { COMPANY_SIZES, kindDetailFields } from '@repo/core/organizations';
import { describe, expect, it } from 'vitest';
import { MOCK_CATEGORIES, MOCK_VALUES } from '@/adapter/outbound/mock/catalog/mock-catalog-client';
import { getDictionary } from '@/i18n/dictionaries';

const es = getDictionary('es');
const en = getDictionary('en');

const keys = (record: object) => Object.keys(record).sort();

// The mock mirrors what cdk-modulith-core's catalog serves
const categoryCodes = MOCK_CATEGORIES.map(({ code }) => code).sort();
const kindCodes = MOCK_CATEGORIES.flatMap(({ kinds }) => kinds.map(({ code }) => code)).sort();
const valueCodes = MOCK_VALUES.map(({ code }) => code).sort();
const detailKeys = [
  ...new Set(kindCodes.flatMap((kind) => kindDetailFields(kind).map(({ key }) => key))),
].sort();

describe('dictionaries', () => {
  it('titles the app with the brand in both languages (D6)', () => {
    expect(es.meta.title).toBe('Chócala');
    expect(en.meta.title).toBe('Chócala');
  });

  it('counts the steps in each language, and closes them with "All set"', () => {
    expect(es.stepper.caption(1, 2)).toBe('Paso 1 de 2');
    expect(en.stepper.caption(2, 2)).toBe('Step 2 of 2');
    expect(en.stepper.done).toBe('All set');
  });

  it.each([
    ['es', es],
    ['en', en],
  ] as const)('translates every code of the catalogue in %s', (_locale, dictionary) => {
    const { catalog } = dictionary.organization.form;

    expect(keys(catalog.categories)).toEqual(categoryCodes);
    expect(keys(catalog.kinds)).toEqual(kindCodes);
    expect(keys(catalog.values)).toEqual(valueCodes);
    expect(dictionary.done.kinds).toBe(catalog.kinds);
  });

  it.each([
    ['es', es],
    ['en', en],
  ] as const)(
    'asks every kind detail and names every company size in %s',
    (_locale, dictionary) => {
      const { details, companySizes } = dictionary.organization.form;

      expect(keys(details)).toEqual(detailKeys);
      expect(keys(companySizes)).toEqual([...COMPANY_SIZES].sort());
    }
  );

  it('leaves a hole for each value the templates need', () => {
    for (const { person, organization, done } of [es, en]) {
      expect(person.form.validation.nameTooLong).toContain('{max}');
      expect(organization.form.validation.tooShort).toContain('{min}');
      expect(organization.form.validation.tooLong).toContain('{max}');
      expect(organization.form.slugStatus.available).toContain('{slug}');
      expect(organization.form.valuesHelper).toContain('{count}');
      expect(organization.form.freePlan).toMatch(/\*\*\{people\}.*\*\*.*\*\*\{kudos\}.*\*\*/);
      expect(done.title).toContain('{name}');
      expect(done.cardFrom).toContain('{name}');
      expect(done.cardMessage).toContain('{organization}');
    }
  });
});
