'use client';

import { Box, Button, HStack, Link, Stack, Text } from '@repo/ui';
import { useEffect, useState } from 'react';
import { sendConsent, startClarity } from '@/lib/clarity';
import { browserStorage, type ConsentChoice, readConsent, saveConsent } from '@/lib/consent';

const REOPEN_EVENT = 'avl:consent-reopen';

export interface ConsentTexts {
  label: string;
  message: string;
  accept: string;
  reject: string;
  privacy: string;
}

interface AnalyticsConsentProps {
  clarityProjectId: string;
  privacyHref: string;
  texts: ConsentTexts;
}

export function AnalyticsConsent({ clarityProjectId, privacyHref, texts }: AnalyticsConsentProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    startClarity(clarityProjectId);
    const stored = readConsent(browserStorage());
    if (stored) {
      sendConsent(stored);
    } else {
      setOpen(true);
    }
    const reopen = () => setOpen(true);
    window.addEventListener(REOPEN_EVENT, reopen);
    return () => window.removeEventListener(REOPEN_EVENT, reopen);
  }, [clarityProjectId]);

  if (!open) return null;

  const choose = (choice: ConsentChoice) => {
    saveConsent(choice, browserStorage());
    sendConsent(choice);
    setOpen(false);
  };

  return (
    <Box
      as="section"
      aria-label={texts.label}
      position="fixed"
      insetX={{ base: 3, md: 6 }}
      bottom={{ base: 3, md: 6 }}
      zIndex="banner"
      maxW="3xl"
      mx="auto"
      p={{ base: 4, md: 5 }}
      bg="bg.surface"
      borderWidth="1px"
      borderColor="border.default"
      borderRadius="2xl"
      shadow="lg"
    >
      <Stack direction={{ base: 'column', md: 'row' }} gap={4} alignItems={{ md: 'center' }}>
        <Text flex="1" fontSize="sm" color="fg.default">
          {texts.message}{' '}
          <Link href={privacyHref} color="primary.fg" textDecoration="underline">
            {texts.privacy}
          </Link>
        </Text>
        {/* Same variant and size: rejecting must be as easy as accepting */}
        <HStack gap={3} flexShrink={0}>
          <Button colorScheme="secondary" variant="outline" onClick={() => choose('denied')}>
            {texts.reject}
          </Button>
          <Button colorScheme="secondary" variant="outline" onClick={() => choose('granted')}>
            {texts.accept}
          </Button>
        </HStack>
      </Stack>
    </Box>
  );
}

interface CookiePreferencesButtonProps {
  label: string;
}

export function CookiePreferencesButton({ label }: CookiePreferencesButtonProps) {
  return (
    <Link asChild color="fg.muted">
      <button type="button" onClick={() => window.dispatchEvent(new Event(REOPEN_EVENT))}>
        {label}
      </button>
    </Link>
  );
}
