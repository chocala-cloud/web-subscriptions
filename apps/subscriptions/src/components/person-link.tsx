'use client';

import { Alert, Button, Text, VStack } from '@repo/ui';
import { buildLoginPath } from '@repo/utils';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { refreshUntilLinked } from '@/lib/auth/person-link-refresher';

const PAGE_PATH = '/onboarding/link';

export function PersonLink() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const run = useCallback(async () => {
    setPending(false);
    const outcome = await refreshUntilLinked();
    if (outcome.status === 'linked') {
      router.replace('/');
    } else if (outcome.status === 'unauthenticated') {
      window.location.assign(buildLoginPath(PAGE_PATH));
    } else {
      setPending(true);
    }
  }, [router]);

  useEffect(() => {
    void run();
  }, [run]);

  if (!pending) {
    return <Text role="status">Finishing setting up your account…</Text>;
  }

  return (
    <VStack alignItems="start" gap={4}>
      <Alert message="Setting up your account is taking longer than usual. Try again in a moment." />
      <Button onClick={() => void run()}>Try again</Button>
    </VStack>
  );
}
