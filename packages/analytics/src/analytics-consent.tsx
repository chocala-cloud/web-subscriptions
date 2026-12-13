'use client';

import { Box, Button, HStack, Link, Stack, Text } from '@repo/ui';
import type { Locale } from '@repo/utils';
import { useEffect, useState } from 'react';
import { sendConsent, startClarity } from './clarity';
import { type ConsentChoice, consentCookie, readConsent } from './consent';
import { ANALYTICS_TEXTS } from './texts';

const REOPEN_EVENT = 'avl:consent-reopen';

const globalPrivacyControl = (): boolean =>
  (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

export interface AnalyticsConsentProps {
  clarityProjectId: string;
  // NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN: the zone, so one choice covers the landing and the app
  cookieDomain?: string;
  privacyHref: string;
  locale: Locale;
}

export function AnalyticsConsent({
  clarityProjectId,
  cookieDomain,
  privacyHref,
  locale,
}: AnalyticsConsentProps) {
  const [open, setOpen] = useState(false);
  const texts = ANALYTICS_TEXTS[locale];

  useEffect(() => {
    startClarity(clarityProjectId);
    const stored = readConsent(document.cookie, globalPrivacyControl());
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
    // biome-ignore lint/suspicious/noDocumentCookie: every browser has it; cookieStore is newer and async
    document.cookie = consentCookie(choice, {
      domain: cookieDomain,
      secure: window.location.protocol === 'https:',
    });
    sendConsent(choice);
    setOpen(false);
  };

  return (
    <Box
      as="section"
      aria-label={texts.cookiePreferences}
      position="fixed"
      insetX={{ base: 2, md: 6 }}
      bottom={{ base: 2, md: 6 }}
      zIndex="banner"
      maxW="3xl"
      mx="auto"
      p={{ base: 3, md: 5 }}
      bg="bg.surface"
      borderWidth="1px"
      borderColor="border.default"
      borderRadius={{ base: 'xl', md: '2xl' }}
      shadow="lg"
    >
      <Stack
        direction={{ base: 'column', md: 'row' }}
        gap={{ base: 2, md: 4 }}
        alignItems={{ md: 'center' }}
      >
        <Text flex="1" fontSize={{ base: 'xs', md: 'sm' }} color="fg.default">
          <Box as="span" hideFrom="md">
            {texts.shortMessage}
          </Box>
          <Box as="span" hideBelow="md">
            {texts.message}
          </Box>{' '}
          <Link href={privacyHref} color="primary.fg" textDecoration="underline">
            {texts.privacyPolicy}
          </Link>
        </Text>
        {/* Same variant and size: rejecting must be as easy as accepting */}
        <HStack gap={3} flexShrink={0}>
          <Button
            colorScheme="secondary"
            variant="outline"
            size={{ base: 'sm', md: 'md' }}
            flex={{ base: 1, md: 'none' }}
            onClick={() => choose('denied')}
          >
            {texts.reject}
          </Button>
          <Button
            colorScheme="secondary"
            variant="outline"
            size={{ base: 'sm', md: 'md' }}
            flex={{ base: 1, md: 'none' }}
            onClick={() => choose('granted')}
          >
            {texts.accept}
          </Button>
        </HStack>
      </Stack>
    </Box>
  );
}

export interface CookiePreferencesButtonProps {
  locale: Locale;
}

export function CookiePreferencesButton({ locale }: CookiePreferencesButtonProps) {
  return (
    <Link asChild color="fg.muted">
      <button type="button" onClick={() => window.dispatchEvent(new Event(REOPEN_EVENT))}>
        {ANALYTICS_TEXTS[locale].cookiePreferences}
      </button>
    </Link>
  );
}
