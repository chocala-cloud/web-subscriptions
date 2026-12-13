import { Box, Grid, HStack, Text, VStack } from '@repo/ui';
import { LineIcon } from '@/components/line-icon';
import type { Dictionary, FormStep } from '@/i18n/dictionary';

const STEPS: readonly FormStep[] = ['person', 'organization'];

export interface OnboardingStepperProps {
  // 'done': every step filled and ticked, under "All set"
  step: FormStep | 'done';
  texts: Dictionary['stepper'];
}

export function OnboardingStepper({ step, texts }: OnboardingStepperProps) {
  const current = step === 'done' ? STEPS.length + 1 : STEPS.indexOf(step) + 1;
  const reached = Math.min(current, STEPS.length);
  const caption = step === 'done' ? texts.done : texts.caption(current, STEPS.length);

  return (
    <VStack
      role="progressbar"
      aria-label={texts.label}
      aria-valuemin={0}
      aria-valuemax={STEPS.length}
      aria-valuenow={reached}
      aria-valuetext={caption}
      alignItems="stretch"
      gap="10px"
    >
      <Text fontSize="xs" fontWeight="semibold" letterSpacing="wide" color="fg.muted">
        {caption}
      </Text>
      <Grid templateColumns={`repeat(${STEPS.length}, minmax(0, 1fr))`} gap={2}>
        {STEPS.map((item, index) => {
          const position = index + 1;
          const isReached = position <= current;
          return (
            <VStack key={item} alignItems="stretch" gap={2}>
              <Box
                h="6px"
                borderRadius="full"
                bg={isReached ? 'primary.solid' : 'primary.subtle'}
              />
              <HStack
                gap="6px"
                fontSize="sm"
                color={isReached ? 'fg.default' : 'fg.muted'}
                fontWeight={position === current ? 'semibold' : 'normal'}
              >
                {position < current && (
                  <LineIcon name="check" strokeWidth={2.5} color="primary.solid" />
                )}
                <span>{texts.steps[item]}</span>
              </HStack>
            </VStack>
          );
        })}
      </Grid>
    </VStack>
  );
}
