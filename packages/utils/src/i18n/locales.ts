export const LOCALES = ['es', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'es';

// ?lang=es on any page of the subscriptions app: the language the visitor came with from the landing
export const LOCALE_QUERY_PARAM = 'lang';

export function isLocale(value: unknown): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

// A BCP 47 tag (es, es-CL, en-US) to the language the sites speak, or null
export function matchLocale(tag: string): Locale | null {
  const language = tag.trim().split('-')[0]?.toLowerCase();
  return isLocale(language) ? language : null;
}

// The supported language the browser weighs highest: "es-CL,es;q=0.9,en;q=0.8" → es
export function matchAcceptLanguage(header: string | null): Locale | null {
  const ranked = (header ?? '')
    .split(',')
    .map((entry, position) => {
      const [tag = '', ...params] = entry.split(';').map((part) => part.trim());
      const quality = params.find((param) => param.startsWith('q='));
      return { tag, position, weight: quality === undefined ? 1 : Number(quality.slice(2)) };
    })
    .filter(({ weight }) => weight > 0)
    .sort((a, b) => b.weight - a.weight || a.position - b.position);

  for (const { tag } of ranked) {
    const locale = matchLocale(tag);
    if (locale) return locale;
  }
  return null;
}
