import { Box, Button, Flex, Heading, HStack, Link, Stack, Text, VStack } from '@repo/ui';
import { buildAuthUrls, DEFAULT_LOCALE, type Locale } from '@repo/utils';
import { BrandLogo } from '@/components/brand-logo';
import { JsonLd } from '@/components/json-ld';
import { KudosPreview } from '@/components/kudos-preview';
import { LanguageSwitcher } from '@/components/language-switcher';
import { getDictionary } from '@/i18n/dictionaries';
import { localePath } from '@/i18n/locale-path';
import { env } from '@/lib/env';
import { homeStructuredData } from '@/lib/structured-data';

interface HomePageProps {
  locale: Locale;
}

export function HomePage({ locale }: HomePageProps) {
  const { home, sampleKudos } = getDictionary(locale);
  const auth = buildAuthUrls(env.NEXT_PUBLIC_SUBSCRIPTIONS_URL, {
    mock: env.NEXT_PUBLIC_MOCK_MODE,
    locale,
  });

  return (
    <Flex as="main" flex="1" bg="bg.canvas" align="center" justify="center" p={{ base: 4, md: 8 }}>
      {locale === DEFAULT_LOCALE && <JsonLd data={homeStructuredData()} />}
      <Flex
        w="full"
        maxW="6xl"
        minH={{ lg: '640px' }}
        bg="bg.surface"
        borderRadius="3xl"
        shadow="lg"
        p={{ base: 6, md: 8 }}
        gap={8}
      >
        <VStack
          flex="1"
          maxW={{ lg: '520px' }}
          alignItems="start"
          gap={8}
          py={{ base: 2, lg: 8 }}
          px={{ lg: 6 }}
        >
          <HStack w="full" justifyContent="space-between" alignItems="center">
            <BrandLogo />
            <LanguageSwitcher locale={locale} />
          </HStack>

          <VStack alignItems="start" gap={4}>
            <Box
              px={3}
              py={1}
              borderRadius="full"
              bg="accent.subtle"
              color="accent.fg"
              fontSize="xs"
              fontWeight="semibold"
            >
              {home.badge}
            </Box>
            <Heading
              as="h1"
              size={{ base: '3xl', md: '4xl' }}
              color="fg.default"
              lineHeight="shorter"
            >
              {home.heading}{' '}
              <Text as="span" color="primary.fg">
                {home.headingAccent}
              </Text>
            </Heading>
            <Text color="fg.muted">{home.lead}</Text>
          </VStack>

          <VStack as="ul" alignItems="start" gap={3} listStyleType="none">
            {home.features.map((feature) => (
              <HStack as="li" key={feature} alignItems="start" gap={3}>
                <Box mt={1.5} boxSize={2} borderRadius="full" bg="primary.solid" flexShrink={0} />
                <Text fontSize="sm" color="fg.default">
                  {feature}
                </Text>
              </HStack>
            ))}
          </VStack>

          <VStack alignItems="start" gap={3} w={{ base: 'full', sm: 'auto' }}>
            <Stack
              direction={{ base: 'column', sm: 'row' }}
              gap={3}
              w={{ base: 'full', sm: 'auto' }}
            >
              <Button asChild colorScheme="primary" size="lg">
                <a href={auth.signUp}>{home.signUp}</a>
              </Button>
              <Button asChild colorScheme="secondary" variant="outline" size="lg">
                <a href={auth.signIn}>{home.signIn}</a>
              </Button>
            </Stack>
            <Text fontSize="xs" color="fg.muted">
              {home.privacyNotice.lead}{' '}
              <Link
                href={localePath(locale, '/privacy')}
                color="fg.muted"
                textDecoration="underline"
              >
                {home.privacyNotice.link}
              </Link>
              .
            </Text>
          </VStack>
        </VStack>

        <KudosPreview kudos={sampleKudos} />
      </Flex>
    </Flex>
  );
}
