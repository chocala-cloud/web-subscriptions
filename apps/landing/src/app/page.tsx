import { Box, Button, Container, Heading, Text, VStack } from '@repo/ui';
import { BrandLogo } from '@/components/brand-logo';
import { env } from '@/lib/env';

export default function HomePage() {
  const signUpUrl = env.NEXT_PUBLIC_SUBSCRIPTIONS_URL;

  return (
    <Box as="main" minH="100vh" bg="bg.canvas">
      <Container maxW="6xl" py={6}>
        <BrandLogo />
      </Container>

      <Container maxW="3xl" py={{ base: 16, md: 28 }}>
        <VStack gap={6} textAlign="center">
          <Heading as="h1" size="4xl">
            Tu servicio, por suscripción
          </Heading>
          <Text fontSize="lg" color="fg.muted">
            Placeholder: propuesta de valor, planes y beneficios.
          </Text>
          <Button asChild size="lg">
            <a href={signUpUrl}>Empezar</a>
          </Button>
        </VStack>
      </Container>
    </Box>
  );
}
