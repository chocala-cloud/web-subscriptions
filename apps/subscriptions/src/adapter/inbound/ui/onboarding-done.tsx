'use client';

import type { Organization } from '@repo/core/organizations';
import { Box, Flex, Heading, Text, VStack } from '@repo/ui';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ONBOARDING_ORGANIZATION_PATH, ORGANIZATION_ADDRESS_PREFIX } from '@/adapter/inbound/paths';
import { recallJustCreated } from '@/adapter/inbound/ui/just-created';
import type { DoneTexts } from '@/i18n/dictionary';
import { fill, translateCode } from '@/i18n/fill';

export interface OnboardingDoneProps {
  firstName: string;
  // From the list of the person's organizations; null right after the creation, while it lags
  organization: Organization | null;
  texts: DoneTexts;
}

// No redirect, no countdown and no way out of /onboarding until the home exists (AVL-31)
export function OnboardingDone({ firstName, organization, texts }: OnboardingDoneProps) {
  const router = useRouter();
  const [shown, setShown] = useState(organization);

  useEffect(() => {
    if (organization !== null) {
      return;
    }
    const created = recallJustCreated();
    if (created === null) {
      router.replace(ONBOARDING_ORGANIZATION_PATH);
    } else {
      setShown(created);
    }
  }, [organization, router]);

  if (shown === null) {
    return null;
  }

  return (
    <VStack alignItems="stretch" gap={8}>
      <Flex direction="column" align="center" bg="accent.solid" borderRadius="2xl" p={10}>
        <VStack
          alignItems="start"
          gap={2}
          w="full"
          maxW="380px"
          p={5}
          bg="bg.surface"
          borderRadius="xl"
          shadow="md"
          transform="rotate(-2deg)"
        >
          <Text
            fontSize="xs"
            lineHeight="16px"
            fontWeight="semibold"
            color="accent.fg"
            overflowWrap="anywhere"
          >
            {fill(texts.cardFrom, { name: firstName })}
          </Text>
          <Text fontSize="sm" color="fg.default" overflowWrap="anywhere">
            {fill(texts.cardMessage, { organization: shown.name })}
          </Text>
          <Text fontSize="xs" lineHeight="16px" color="fg.muted" overflowWrap="anywhere">
            {`${ORGANIZATION_ADDRESS_PREFIX}${shown.slug} · ${translateCode(texts.kinds, shown.kind, shown.kind)}`}
          </Text>
        </VStack>
      </Flex>

      <VStack gap={2} textAlign="center">
        <Heading
          as="h1"
          fontSize="3xl"
          lineHeight="38px"
          fontWeight="bold"
          letterSpacing="tight"
          color="fg.default"
          overflowWrap="anywhere"
        >
          {fill(texts.title, { name: firstName })}
        </Heading>
        <Text color="fg.muted">{texts.description}</Text>
      </VStack>

      <Box role="note" bg="bg.muted" borderRadius="xl" p={5} textAlign="center">
        <VStack gap={1}>
          <Text fontSize="sm" fontWeight="semibold" color="fg.default">
            {texts.underConstructionTitle}
          </Text>
          <Text fontSize="sm" color="fg.muted">
            {texts.underConstruction}
          </Text>
        </VStack>
      </Box>
    </VStack>
  );
}
