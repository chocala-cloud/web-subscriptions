import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n/dictionaries';

const es = getDictionary('es');
const en = getDictionary('en');

describe('dictionaries', () => {
  it('titles the app with the brand in both languages (D6)', () => {
    expect(es.meta.title).toBe('Chócala');
    expect(en.meta.title).toBe('Chócala');
  });

  it('counts the steps in each language', () => {
    expect(es.stepper.caption(1, 2)).toBe('Paso 1 de 2');
    expect(en.stepper.caption(2, 2)).toBe('Step 2 of 2');
  });
});
