import { Box, Button, Text, VStack } from '@repo/ui';
import { HOME_PATH } from '@/adapter/inbound/paths';
import { OnboardingShell } from '@/components/onboarding-shell';

function WelcomeKudo() {
  return (
    <Box
      bg="accent.solid"
      borderRadius="2xl"
      p={{ base: 6, md: 10 }}
      display="flex"
      justifyContent="center"
    >
      <VStack
        w="full"
        maxW="380px"
        alignItems="stretch"
        gap={2}
        p={5}
        bg="bg.surface"
        borderRadius="xl"
        shadow="md"
        transform="rotate(-2deg)"
      >
        <Text fontSize="xs" fontWeight="semibold" color="accent.fg">
          chócala → you · Welcome aboard
        </Text>
        <Text fontSize="sm" color="fg.default">
          Your organization is ready for its first chócala.
        </Text>
      </VStack>
    </Box>
  );
}

export default function OnboardingDonePage() {
  return (
    <OnboardingShell
      step="done"
      title="You're all set"
      description="Invite your team and give your first chócala."
      hero={<WelcomeKudo />}
    >
      <Button asChild size="lg" w="full">
        <a href={HOME_PATH}>Go to home</a>
      </Button>
    </OnboardingShell>
  );
}
