import { Flex, Heading, HStack, Text, VStack } from '@repo/ui';
import { LineIcon } from '@/components/line-icon';
import type { OrganizationFormTexts } from '@/i18n/dictionary';

export interface FreePlanLimitProps {
  texts: OrganizationFormTexts['limit'];
}

// The design's buttons lead to the home and the plans page, which do not exist yet: left out
export function FreePlanLimit({ texts }: FreePlanLimitProps) {
  return (
    <VStack role="alert" alignItems="stretch" gap={7}>
      <Flex
        w="48px"
        h="48px"
        borderRadius="full"
        bg="accent.subtle"
        align="center"
        justify="center"
        color="accent.fg"
      >
        <LineIcon name="lock" size={24} />
      </Flex>
      <VStack alignItems="start" gap={2}>
        <Heading
          as="h2"
          fontSize="2xl"
          lineHeight="32px"
          fontWeight="bold"
          letterSpacing="tight"
          color="fg.default"
        >
          {texts.title}
        </Heading>
        <Text color="fg.muted">{texts.description}</Text>
      </VStack>
      <VStack
        alignItems="start"
        gap={3}
        p={4}
        bg="bg.subtle"
        borderWidth="1px"
        borderColor="border.subtle"
        borderRadius="xl"
      >
        <Text fontSize="sm" fontWeight="semibold" color="fg.default">
          {texts.benefitsTitle}
        </Text>
        <VStack as="ul" alignItems="start" gap={2} listStyleType="none" fontSize="sm">
          {texts.benefits.map((benefit) => (
            <HStack as="li" key={benefit} gap={2} color="fg.default">
              <LineIcon name="check" strokeWidth={2.5} color="primary.solid" />
              <Text>{benefit}</Text>
            </HStack>
          ))}
        </VStack>
      </VStack>
    </VStack>
  );
}
