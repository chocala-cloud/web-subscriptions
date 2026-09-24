import { Box, ColorModeToggle, Container, Header, Heading, Link, Text, VStack } from '@repo/ui';
import { BrandLogo } from '@/components/brand-logo';
import { env } from '@/lib/config/env';

export default function SubscriptionsHomePage() {
  return (
    <Box minH="100vh" bg="bg.canvas">
      <Header logo={<BrandLogo />} actions={<ColorModeToggle size="sm" />} />

      <Container as="main" maxW="6xl" pt="96px" pb={12}>
        <VStack alignItems="start" gap={2}>
          <Heading as="h1" size="2xl">
            Mi suscripción
          </Heading>
          <Text color="fg.muted">
            Placeholder: área autenticada. El acceso se protegerá con Amazon Cognito (Hosted UI).
          </Text>
          <Link href={env.NEXT_PUBLIC_LANDING_URL} color="fg.muted" fontSize="sm">
            Volver al sitio
          </Link>
        </VStack>
      </Container>
    </Box>
  );
}
