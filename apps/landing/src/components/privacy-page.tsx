import { Box, Heading, HStack, Link, Text, VStack } from '@repo/ui';
import type { Locale } from '@repo/utils';
import { BrandLogo } from '@/components/brand-logo';
import { LanguageSwitcher } from '@/components/language-switcher';
import { getDictionary } from '@/i18n/dictionaries';
import type { Dictionary, PrivacySection } from '@/i18n/dictionary';
import { localePath } from '@/i18n/locale-path';
import {
  COOKIES,
  type CookieKind,
  DATA_CONTROLLER,
  MICROSOFT_PRIVACY_URL,
  PRIVACY_POLICY_UPDATED,
} from '@/lib/privacy';

interface PrivacyPageProps {
  locale: Locale;
}

function Section({ heading, paragraphs, items }: PrivacySection) {
  return (
    <VStack as="section" alignItems="start" gap={3}>
      <Heading as="h2" size="lg" color="fg.default">
        {heading}
      </Heading>
      {paragraphs.map((paragraph) => (
        <Text key={paragraph} color="fg.muted">
          {paragraph}
        </Text>
      ))}
      {items && (
        <VStack as="ul" alignItems="start" gap={2} ps={5} listStyleType="disc" color="fg.muted">
          {items.map((item) => (
            <Text as="li" key={item}>
              {item}
            </Text>
          ))}
        </VStack>
      )}
    </VStack>
  );
}

const cellStyle = {
  px: 3,
  py: 2,
  textAlign: 'start',
  verticalAlign: 'top',
  borderBottomWidth: '1px',
  borderColor: 'border.default',
} as const;

interface CookieTableProps {
  kind: CookieKind;
  texts: Dictionary['privacy']['cookies'];
}

function CookieTable({ kind, texts }: CookieTableProps) {
  const headingId = `cookies-${kind}`;

  return (
    <VStack alignItems="start" gap={2} w="full">
      <Heading as="h3" id={headingId} size="md" color="fg.default">
        {texts.tables[kind].heading}
      </Heading>
      <Text color="fg.muted">{texts.tables[kind].intro}</Text>
      {/* Four columns do not fit a phone: the table scrolls, the page does not */}
      <Box w="full" overflowX="auto">
        <Box as="table" aria-labelledby={headingId} w="full" fontSize="sm" color="fg.muted">
          <Box as="thead" color="fg.default">
            <Box as="tr">
              {(['name', 'host', 'purpose', 'duration'] as const).map((column) => (
                <Box asChild key={column} fontWeight="semibold" {...cellStyle}>
                  <th scope="col">{texts.columns[column]}</th>
                </Box>
              ))}
            </Box>
          </Box>
          <Box as="tbody">
            {COOKIES.filter((cookie) => cookie.kind === kind).map((cookie) => (
              <Box as="tr" key={cookie.name}>
                <Box asChild {...cellStyle}>
                  <th scope="row">
                    <Text as="code" fontWeight="semibold" color="fg.default" whiteSpace="nowrap">
                      {cookie.name}
                    </Text>
                  </th>
                </Box>
                <Box as="td" {...cellStyle}>
                  {'subdomains' in cookie ? texts.subdomains(cookie.host) : cookie.host}
                </Box>
                <Box as="td" minW="200px" {...cellStyle}>
                  {texts.rows[cookie.name].purpose}
                </Box>
                <Box as="td" {...cellStyle}>
                  {texts.rows[cookie.name].duration}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </VStack>
  );
}

export function PrivacyPage({ locale }: PrivacyPageProps) {
  const { privacy } = getDictionary(locale);
  const updated = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(PRIVACY_POLICY_UPDATED)
  );

  return (
    <Box as="main" flex="1" bg="bg.canvas" p={{ base: 4, md: 8 }}>
      <VStack
        maxW="3xl"
        mx="auto"
        alignItems="start"
        gap={8}
        bg="bg.surface"
        borderRadius="3xl"
        shadow="lg"
        p={{ base: 6, md: 10 }}
      >
        <HStack w="full" justifyContent="space-between" alignItems="center">
          <Link href={localePath(locale)}>
            <BrandLogo />
          </Link>
          <LanguageSwitcher locale={locale} path="/privacy" />
        </HStack>

        <VStack alignItems="start" gap={2}>
          <Heading as="h1" size={{ base: '3xl', md: '4xl' }} color="fg.default">
            {privacy.title}
          </Heading>
          <Text fontSize="sm" color="fg.muted">
            {privacy.updated}: <time dateTime={PRIVACY_POLICY_UPDATED}>{updated}</time>
          </Text>
        </VStack>

        <VStack as="section" alignItems="start" gap={3}>
          <Heading as="h2" size="lg" color="fg.default">
            {privacy.controller.heading}
          </Heading>
          <Text color="fg.muted">{privacy.controller.body(DATA_CONTROLLER.name)}</Text>
          <Text color="fg.muted">
            {privacy.controller.contact}{' '}
            <Link href={`mailto:${DATA_CONTROLLER.email}`} color="primary.fg">
              {DATA_CONTROLLER.email}
            </Link>
          </Text>
        </VStack>

        {privacy.sections.map((section) => (
          <Section key={section.heading} {...section} />
        ))}
        <Link href={MICROSOFT_PRIVACY_URL} color="primary.fg" target="_blank" rel="noopener">
          {privacy.microsoftPrivacy}
        </Link>
        <Section {...privacy.retention} />

        <VStack as="section" alignItems="start" gap={6} w="full">
          <VStack alignItems="start" gap={3}>
            <Heading as="h2" size="lg" color="fg.default">
              {privacy.cookies.heading}
            </Heading>
            <Text color="fg.muted">{privacy.cookies.intro}</Text>
          </VStack>
          <CookieTable kind="necessary" texts={privacy.cookies} />
          <CookieTable kind="analytics" texts={privacy.cookies} />
        </VStack>

        <Section {...privacy.choice} />
        <Section {...privacy.rights} />
        <Section {...privacy.changes} />
      </VStack>
    </Box>
  );
}
