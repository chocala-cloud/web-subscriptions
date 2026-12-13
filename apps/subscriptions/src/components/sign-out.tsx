import { LOGOUT_PATH } from '@repo/utils';
import { signOutMock } from '@/adapter/inbound/mock/mock-auth-actions';
import { SignOutButton } from '@/adapter/inbound/ui/sign-out-button';
import { env } from '@/config/env';

export interface SignOutProps {
  label: string;
  inline?: boolean;
}

export function SignOut({ label, inline }: SignOutProps) {
  return (
    <SignOutButton
      action={env.NEXT_PUBLIC_MOCK_MODE ? signOutMock : LOGOUT_PATH}
      label={label}
      inline={inline}
    />
  );
}
