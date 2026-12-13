import { Box, Button } from '@repo/ui';

export interface SignOutButtonProps {
  // The BFF's logout path, or the mock's server action
  action: string | (() => Promise<void>);
  label: string;
  // A link inside a line of text, as in "Not you? Sign out"
  inline?: boolean;
}

// A form, not fetch: only a top-level navigation follows the BFF's 302 and ends the Cognito session
export function SignOutButton({ action, label, inline = false }: SignOutButtonProps) {
  return (
    // React posts a server action itself and warns about a method next to one
    <form method={typeof action === 'string' ? 'post' : undefined} action={action}>
      {inline ? (
        <Box
          asChild
          color="primary.fg"
          textDecoration="underline"
          cursor="pointer"
          _hover={{ color: 'fg.default' }}
        >
          <button type="submit">{label}</button>
        </Box>
      ) : (
        <Button type="submit" size="sm" variant="outline" colorScheme="secondary">
          {label}
        </Button>
      )}
    </form>
  );
}
