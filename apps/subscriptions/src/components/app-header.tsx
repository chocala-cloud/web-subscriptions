import { ColorModeToggle, Header } from '@repo/ui';
import { BrandLogo } from '@/components/brand-logo';
import { SignOut } from '@/components/sign-out';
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
          <SignOut label={texts.signOut} />
        </>
      }
    />
  );
}
