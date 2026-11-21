import type { OnboardingStep } from '@repo/core/onboarding';
import { Box, Card, Flex, Heading, Text, VStack } from '@repo/ui';
import type { ReactNode } from 'react';
import { AppHeader } from '@/components/app-header';
import { OnboardingStepper } from '@/components/onboarding-stepper';

export interface OnboardingShellProps {
  step: OnboardingStep;
  title: string;
  description: string;
  children: ReactNode;
}

export function OnboardingShell({ step, title, description, children }: OnboardingShellProps) {
  return (
    <Box minH="100vh" bg="bg.canvas">
      <AppHeader />
      <Flex as="main" justify="center" px={4} pt="112px" pb={16}>
        <Card w="full" maxW="640px" borderRadius="2xl" shadow="lg" p={{ base: 6, md: 10 }}>
          <VStack alignItems="stretch" gap={8}>
            <OnboardingStepper step={step} />
            <VStack alignItems="start" gap={2}>
              <Heading
                as="h1"
                fontSize="3xl"
                lineHeight="38px"
                fontWeight="bold"
                letterSpacing="tight"
                color="fg.default"
                w="full"
              >
                {title}
              </Heading>
              <Text color="fg.muted" w="full">
                {description}
              </Text>
            </VStack>
            {children}
          </VStack>
        </Card>
      </Flex>
    </Box>
  );
}
