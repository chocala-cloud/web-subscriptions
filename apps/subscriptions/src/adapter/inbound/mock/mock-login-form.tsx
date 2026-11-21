'use client';

import { Alert, Button, Field, Input, VStack } from '@repo/ui';
import { useActionState } from 'react';
import { signInMock } from './mock-auth-actions';
import { SIGN_IN_MOCK_IDLE } from './sign-in-mock-state';

export interface MockLoginFormProps {
  returnTo: string;
  defaultEmail: string;
}

export function MockLoginForm({ returnTo, defaultEmail }: MockLoginFormProps) {
  const [state, action, pending] = useActionState(signInMock, SIGN_IN_MOCK_IDLE);

  return (
    <form action={action}>
      <VStack alignItems="stretch" gap={5}>
        {state.error && <Alert message={state.error} />}
        <input type="hidden" name="returnTo" value={returnTo} />

        <Field.Root required disabled={pending}>
          <Field.Label>
            Email <Field.RequiredIndicator />
          </Field.Label>
          <Input name="email" type="email" autoComplete="username" defaultValue={defaultEmail} />
        </Field.Root>

        <Field.Root required disabled={pending}>
          <Field.Label>
            Password <Field.RequiredIndicator />
          </Field.Label>
          <Input name="password" type="password" autoComplete="current-password" />
          <Field.HelperText>MOCK_USER_PASSWORD in .env.local</Field.HelperText>
        </Field.Root>

        <Button type="submit" size="lg" loading={pending} w="full">
          Sign in
        </Button>
      </VStack>
    </form>
  );
}
