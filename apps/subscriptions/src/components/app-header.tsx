import { ColorModeToggle, Header } from '@repo/ui';
import { BrandLogo } from '@/components/brand-logo';
import { SignOutButton } from '@/components/sign-out-button';
import { env } from '@/lib/config/env';

export function AppHeader() {
  return (
    <Header
      logo={<BrandLogo />}
      actions={
        <>
          <ColorModeToggle size="sm" />
          {!env.NEXT_PUBLIC_MOCK_MODE && <SignOutButton />}
        </>
      }
    />
  );
}
