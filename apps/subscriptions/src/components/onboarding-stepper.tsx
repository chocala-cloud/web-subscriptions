import type { OnboardingStep } from '@repo/core/onboarding';
import { Box, Grid, HStack, Text, VStack } from '@repo/ui';

const STEPS: readonly { step: OnboardingStep; label: string }[] = [
  { step: 'person', label: 'Your details' },
  { step: 'organization', label: 'Your organization' },
];

export interface OnboardingStepperProps {
  step: OnboardingStep;
}

export function OnboardingStepper({ step }: OnboardingStepperProps) {
  const current = STEPS.findIndex((item) => item.step === step) + 1;
  const caption = `Step ${current} of ${STEPS.length}`;

  return (
    <VStack
      role="progressbar"
      aria-label="Onboarding progress"
      aria-valuemin={0}
      aria-valuemax={STEPS.length}
      aria-valuenow={current}
      aria-valuetext={caption}
      alignItems="stretch"
      gap="10px"
    >
      <Text fontSize="xs" fontWeight="semibold" letterSpacing="wide" color="fg.muted">
        {caption}
      </Text>
      <Grid templateColumns={`repeat(${STEPS.length}, minmax(0, 1fr))`} gap={2}>
        {STEPS.map(({ label }, index) => {
          const position = index + 1;
          const isReached = position <= current;
          const isDone = position < current;
          return (
            <VStack key={label} alignItems="stretch" gap={2}>
              <Box h="6px" borderRadius="full" bg={isReached ? 'primary.solid' : 'primary.muted'} />
              <HStack
                gap="6px"
                fontSize="sm"
                color={isReached ? 'fg.default' : 'fg.muted'}
                fontWeight={position === current ? 'semibold' : 'normal'}
              >
                {isDone && (
                  <Box as="span" color="primary.solid" display="inline-flex" aria-hidden>
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </Box>
                )}
                <span>{label}</span>
              </HStack>
            </VStack>
          );
        })}
      </Grid>
    </VStack>
  );
}
