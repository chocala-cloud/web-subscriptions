import { Box, Heading, HStack, Link, Text, VStack } from '@repo/ui';
import type { Locale } from '@repo/utils';
import { BrandLogo } from '@/components/brand-logo';
import { LanguageSwitcher } from '@/components/language-switcher';
import { getDictionary } from '@/i18n/dictionaries';
import type { PrivacySection } from '@/i18n/dictionary';
import { localePath } from '@/i18n/locale-path';
import {
  CLARITY_COOKIES,
  DATA_CONTROLLER,
  MICROSOFT_PRIVACY_URL,
  PRIVACY_POLICY_UPDATED,
} from '@/lib/privacy';

interface PrivacyPageProps {
  locale: Locale;
}

function Section({ heading, paragraphs }: PrivacySection) {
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

        <VStack as="section" alignItems="start" gap={3}>
          <Heading as="h2" size="lg" color="fg.default">
            {privacy.cookies.heading}
          </Heading>
          <Text color="fg.muted">{privacy.cookies.intro}</Text>
          <VStack as="ul" alignItems="start" gap={2} listStyleType="none">
            {CLARITY_COOKIES.map(({ name, party }) => (
              <Text as="li" key={name} fontSize="sm" color="fg.muted">
                <Text as="code" fontWeight="semibold" color="fg.default">
                  {name}
                </Text>{' '}
                ({party === 'first' ? privacy.cookies.firstParty : privacy.cookies.thirdParty}):{' '}
                {privacy.cookies.purposes[name]}
              </Text>
            ))}
          </VStack>
          <Text color="fg.muted">{privacy.cookies.storage}</Text>
        </VStack>

        <Section {...privacy.choice} />
        <Section {...privacy.rights} />
      </VStack>
    </Box>
  );
}
