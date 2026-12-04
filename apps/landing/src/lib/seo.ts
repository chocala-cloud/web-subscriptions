import type { Locale } from '@repo/utils';
import type { Metadata } from 'next';
import { getDictionary } from '@/i18n/dictionaries';

export function siteMetadata(locale: Locale): Metadata {
  const { meta } = getDictionary(locale);
  return {
    title: meta.title,
    description: meta.description,
  };
}
