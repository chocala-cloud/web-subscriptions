import { ColorModeToggle, Header } from '@repo/ui';
import { SignOutButton } from '@/adapter/inbound/ui/sign-out-button';
import { BrandLogo } from '@/components/brand-logo';
import { env } from '@/config/env';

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
