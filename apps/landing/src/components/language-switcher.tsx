import { Link } from '@repo/ui';
import { LOCALES, type Locale } from '@repo/utils';
import { getDictionary } from '@/i18n/dictionaries';
import { localePath } from '@/i18n/locale-path';

interface LanguageSwitcherProps {
  locale: Locale;
  path?: string;
}

// A plain link to the same page in the other language: Google asks for no redirect by language
export function LanguageSwitcher({ locale, path = '/' }: LanguageSwitcherProps) {
  return LOCALES.filter((other) => other !== locale).map((other) => (
    <Link
      key={other}
      href={localePath(other, path)}
      hrefLang={other}
      lang={other}
      fontSize="sm"
      color="fg.muted"
    >
      {getDictionary(other).languageName}
    </Link>
  ));
}
