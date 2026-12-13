import type { OnboardingStep } from '@repo/core/onboarding';
import { Box, Card, Flex, Heading, Text, VStack } from '@repo/ui';
import type { Locale } from '@repo/utils';
import type { ReactNode } from 'react';
import { AppFooter } from '@/components/app-footer';
import { AppHeader } from '@/components/app-header';
import { OnboardingStepper } from '@/components/onboarding-stepper';
import { getDictionary } from '@/i18n/dictionaries';

export interface OnboardingShellProps {
  locale: Locale;
  step: OnboardingStep;
  title: string;
  description: string;
  children: ReactNode;
}

export function OnboardingShell({
  locale,
  step,
  title,
  description,
  children,
}: OnboardingShellProps) {
  const { header, stepper } = getDictionary(locale);

  return (
    <Box minH="100vh" bg="bg.canvas">
      <AppHeader texts={header} />
      <Flex as="main" justify="center" px={4} pt="112px" pb={16}>
        <Card w="full" maxW="640px" borderRadius="2xl" shadow="lg" p={{ base: 6, md: 10 }}>
          <VStack alignItems="stretch" gap={8}>
            <OnboardingStepper step={step} texts={stepper} />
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
      <AppFooter locale={locale} />
    </Box>
  );
}
