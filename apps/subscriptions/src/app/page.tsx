import { Box, Container, Heading, Link, Text, VStack } from '@repo/ui';
import { requirePerson } from '@/adapter/inbound/next/require-access';
import { HOME_PATH } from '@/adapter/inbound/paths';
import { AppHeader } from '@/components/app-header';
import { env } from '@/config/env';

export default async function SubscriptionsHomePage() {
  await requirePerson(HOME_PATH);

  return (
    <Box minH="100vh" bg="bg.canvas">
      <AppHeader />

      <Container as="main" maxW="6xl" pt="96px" pb={12}>
        <VStack alignItems="start" gap={2}>
          <Heading as="h1" size="2xl">
            My subscription
          </Heading>
          <Text color="fg.muted">You are signed in.</Text>
          <Link href={env.NEXT_PUBLIC_LANDING_URL} color="fg.muted" fontSize="sm">
            Back to the site
          </Link>
        </VStack>
      </Container>
    </Box>
  );
}
