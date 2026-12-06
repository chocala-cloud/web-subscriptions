import { ColorModeToggle, Header } from '@repo/ui';
import { LOGOUT_PATH } from '@repo/utils';
import { signOutMock } from '@/adapter/inbound/mock/mock-auth-actions';
import { SignOutButton } from '@/adapter/inbound/ui/sign-out-button';
import { BrandLogo } from '@/components/brand-logo';
import { env } from '@/config/env';
import type { Dictionary } from '@/i18n/dictionary';

export interface AppHeaderProps {
  texts: Dictionary['header'];
}

export function AppHeader({ texts }: AppHeaderProps) {
  return (
    <Header
      logo={<BrandLogo />}
      actions={
        <>
          <ColorModeToggle size="sm" aria-label={texts.colorMode} />
          <SignOutButton
            action={env.NEXT_PUBLIC_MOCK_MODE ? signOutMock : LOGOUT_PATH}
            label={texts.signOut}
          />
        </>
      }
    />
  );
}
