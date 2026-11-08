import { Button } from '@repo/ui';

// A form, not fetch: only a top-level navigation follows the BFF's 302 and ends the Cognito session
export function SignOutButton() {
  return (
    <form method="post" action="/api/auth/logout">
      <Button type="submit" size="sm" variant="outline" colorScheme="secondary">
        Sign out
      </Button>
    </form>
  );
}
