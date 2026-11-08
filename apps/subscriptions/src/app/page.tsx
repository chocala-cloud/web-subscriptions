import { Box, Container, Heading, Link, Text, VStack } from '@repo/ui';
import { AppHeader } from '@/components/app-header';
import { requireSession } from '@/lib/auth/require-session';
import { env } from '@/lib/config/env';

export default async function SubscriptionsHomePage() {
  await requireSession('/');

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
