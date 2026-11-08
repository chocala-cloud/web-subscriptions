import { Box, Container, Heading, Text, VStack } from '@repo/ui';
import { requireOnboarding } from '@/adapter/inbound/next/require-access';
import { listCountries } from '@/adapter/inbound/ui/countries';
import { PersonForm } from '@/adapter/inbound/ui/person-form';
import { AppHeader } from '@/components/app-header';
import { getServerUseCases } from '@/composition/server';

export default async function OnboardingPage() {
  await requireOnboarding();
  const { email } = await (await getServerUseCases()).prefillPerson.handle();

  return (
    <Box minH="100vh" bg="bg.canvas">
      <AppHeader />
      <Container as="main" maxW="xl" pt="96px" pb={12}>
        <VStack alignItems="stretch" gap={6}>
          <VStack alignItems="start" gap={2}>
            <Heading as="h1" size="2xl">
              Your details
            </Heading>
            <Text color="fg.muted">Tell us who you are to finish setting up your account.</Text>
          </VStack>
          <PersonForm defaultEmail={email} countries={listCountries('en')} />
        </VStack>
      </Container>
    </Box>
  );
}
