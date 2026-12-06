import type { Locale } from '@repo/utils';
import type { Dictionary } from '../dictionary';
import { en } from './en';
import { es } from './es';

const DICTIONARIES: Record<Locale, Dictionary> = { es, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
