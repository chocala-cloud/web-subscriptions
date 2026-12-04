import { Button } from '@repo/ui';

export interface SignOutButtonProps {
  // The BFF's logout path, or the mock's server action
  action: string | (() => Promise<void>);
  label: string;
}

// A form, not fetch: only a top-level navigation follows the BFF's 302 and ends the Cognito session
export function SignOutButton({ action, label }: SignOutButtonProps) {
  return (
    <form method="post" action={action}>
      <Button type="submit" size="sm" variant="outline" colorScheme="secondary">
        {label}
      </Button>
    </form>
  );
}
