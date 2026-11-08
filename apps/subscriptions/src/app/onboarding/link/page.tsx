import { Box, Container } from '@repo/ui';
import { redirect } from 'next/navigation';
import { AppHeader } from '@/components/app-header';
import { PersonLink } from '@/components/person-link';
import { env } from '@/lib/config/env';

export default function PersonLinkPage() {
  if (env.NEXT_PUBLIC_MOCK_MODE) {
    redirect('/');
  }

  return (
    <Box minH="100vh" bg="bg.canvas">
      <AppHeader />
      <Container as="main" maxW="xl" pt="96px" pb={12}>
        <PersonLink />
      </Container>
    </Box>
  );
}
