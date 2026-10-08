import { Box, Button, Flex, Heading, HStack, Stack, Text, VStack } from '@repo/ui';
import { buildAuthUrls } from '@repo/utils';
import { BrandLogo } from '@/components/brand-logo';
import { KudosPreview } from '@/components/kudos-preview';
import { env } from '@/lib/env';

const FEATURES = [
  'Give chócalas to your teammates, tied to your company values.',
  'Join someone else’s recognition with a single tap.',
  'See who recognizes and who gets recognized every month.',
];

export default function HomePage() {
  const auth = buildAuthUrls(env.NEXT_PUBLIC_SUBSCRIPTIONS_URL, {
    mock: env.NEXT_PUBLIC_MOCK_MODE,
  });

  return (
    <Flex
      as="main"
      minH="100vh"
      bg="bg.canvas"
      align="center"
      justify="center"
      p={{ base: 4, md: 8 }}
    >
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
          <BrandLogo />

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
              Under construction
            </Box>
            <Heading
              as="h1"
              size={{ base: '3xl', md: '4xl' }}
              color="fg.default"
              lineHeight="shorter"
            >
              Recognize your team,{' '}
              <Text as="span" color="primary.fg">
                with a chócala.
              </Text>
            </Heading>
            <Text color="fg.muted">
              We are building the easiest way to give and receive recognition at work.
            </Text>
          </VStack>

          <VStack as="ul" alignItems="start" gap={3} listStyleType="none">
            {FEATURES.map((feature) => (
              <HStack as="li" key={feature} alignItems="start" gap={3}>
                <Box mt={1.5} boxSize={2} borderRadius="full" bg="primary.solid" flexShrink={0} />
                <Text fontSize="sm" color="fg.default">
                  {feature}
                </Text>
              </HStack>
            ))}
          </VStack>

          <Stack direction={{ base: 'column', sm: 'row' }} gap={3} w={{ base: 'full', sm: 'auto' }}>
            <Button asChild colorScheme="primary" size="lg">
              <a href={auth.signUp}>Sign up</a>
            </Button>
            <Button asChild colorScheme="secondary" variant="outline" size="lg">
              <a href={auth.signIn}>Sign in</a>
            </Button>
          </Stack>
        </VStack>

        <KudosPreview />
      </Flex>
    </Flex>
  );
}
