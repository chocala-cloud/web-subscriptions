import { Card, Flex, Heading, Text, VStack } from '@repo/ui';
import { MockLoginForm } from '@/adapter/inbound/mock/mock-login-form';
import { BrandLogo } from '@/components/brand-logo';
import { env } from '@/config/env';

interface MockLoginPageProps {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}

// A route only in mock builds (pageExtensions in next.config.ts): it stands in for Cognito's login
export default async function MockLoginPage({ searchParams }: MockLoginPageProps) {
  const { returnTo } = await searchParams;

  return (
    <Flex as="main" minH="100vh" bg="bg.canvas" align="center" justify="center" px={4}>
      <Card w="full" maxW="440px" borderRadius="2xl" shadow="lg" p={{ base: 6, md: 10 }}>
        <VStack alignItems="stretch" gap={8}>
          <BrandLogo />
          <VStack alignItems="start" gap={2}>
            <Heading as="h1" fontSize="2xl" fontWeight="bold" color="fg.default">
              Sign in
            </Heading>
            <Text color="fg.muted">Mock mode: no backend is called.</Text>
          </VStack>
          <MockLoginForm
            returnTo={typeof returnTo === 'string' ? returnTo : '/'}
            defaultEmail={env.MOCK_USER_EMAIL}
          />
        </VStack>
      </Card>
    </Flex>
  );
}
