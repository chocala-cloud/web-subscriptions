'use client';

import type { CreatePersonOutputValue } from '@repo/core/onboarding';
import { Alert, Button, Field, Flex, Grid, Input, NativeSelect, Text, VStack } from '@repo/ui';
import { buildLoginPath } from '@repo/utils';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { z } from 'zod';
import { HOME_PATH, ONBOARDING_PATH } from '@/adapter/inbound/paths';
import type { Country } from '@/adapter/inbound/ui/countries';
import { personFormSchema } from '@/adapter/inbound/ui/person-form-schema';
import { createPerson, linkPerson } from '@/composition/browser';

type FieldName = 'firstName' | 'lastName' | 'email' | 'nationality';
type FieldErrors = Partial<Record<FieldName, string>>;
type Phase = 'editing' | 'busy' | 'pending';

const FAILURE_MESSAGES = {
  rejected: "We couldn't save your details. Check them and try again.",
  failed: 'Something went wrong. Try again in a moment.',
} as const;

// Visual only until the person API takes a phone: not validated or sent
const PHONE_PREFIXES = [
  { code: 'ES', prefix: '+34' },
  { code: 'PT', prefix: '+351' },
  { code: 'FR', prefix: '+33' },
  { code: 'GB', prefix: '+44' },
  { code: 'CL', prefix: '+56' },
] as const;

export interface PersonFormProps {
  defaultEmail: string;
  // Named on the server: Node's and the browser's ICU may name a country differently
  countries: Country[];
}

export function PersonForm({ defaultEmail, countries }: PersonFormProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('editing');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);

  function settle({ status }: CreatePersonOutputValue) {
    if (status === 'linked') {
      router.replace(HOME_PATH);
    } else if (status === 'unauthenticated') {
      window.location.assign(buildLoginPath(ONBOARDING_PATH));
    } else if (status === 'pending') {
      setPhase('pending');
    } else {
      setFailure(FAILURE_MESSAGES[status]);
      setPhase('editing');
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = personFormSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget))
    );
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      setErrors({
        firstName: fieldErrors.firstName?.[0],
        lastName: fieldErrors.lastName?.[0],
        email: fieldErrors.email?.[0],
        nationality: fieldErrors.nationality?.[0],
      });
      return;
    }

    setErrors({});
    setFailure(null);
    setPhase('busy');
    settle(await createPerson.handle(parsed.data));
  }

  async function retryLink() {
    setPhase('busy');
    settle(await linkPerson.handle());
  }

  if (phase === 'pending') {
    return (
      <VStack alignItems="start" gap={4}>
        <Alert message="Setting up your account is taking longer than usual. Try again in a moment." />
        <Button onClick={() => void retryLink()}>Try again</Button>
      </VStack>
    );
  }

  const busy = phase === 'busy';

  return (
    <form onSubmit={handleSubmit} noValidate>
      <VStack alignItems="stretch" gap={8}>
        {failure && <Alert message={failure} />}

        <Grid
          templateColumns={{ base: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }}
          columnGap={4}
          rowGap={5}
        >
          <Field.Root required disabled={busy} invalid={errors.firstName !== undefined}>
            <Field.Label>
              First name <Field.RequiredIndicator />
            </Field.Label>
            <Input name="firstName" autoComplete="given-name" placeholder="Ana" />
            <Field.ErrorText>{errors.firstName}</Field.ErrorText>
          </Field.Root>

          <Field.Root disabled={busy} invalid={errors.lastName !== undefined}>
            <Field.Label>Last name</Field.Label>
            <Input name="lastName" autoComplete="family-name" placeholder="García" />
            <Field.ErrorText>{errors.lastName}</Field.ErrorText>
          </Field.Root>

          <Field.Root
            required
            disabled={busy}
            invalid={errors.email !== undefined}
            gridColumn="1 / -1"
          >
            <Field.Label>
              Email <Field.RequiredIndicator />
            </Field.Label>
            <Input name="email" type="email" autoComplete="email" defaultValue={defaultEmail} />
            {errors.email ? (
              <Field.ErrorText>{errors.email}</Field.ErrorText>
            ) : (
              <Field.HelperText>From your account. You can change it.</Field.HelperText>
            )}
          </Field.Root>

          <Field.Root required disabled={busy} gridColumn="1 / -1">
            <Field.Label>
              Phone <Field.RequiredIndicator />
            </Field.Label>
            <Flex gap={2} w="full">
              <NativeSelect.Root w="128px" flexShrink={0}>
                <NativeSelect.Field name="phonePrefix" aria-label="Country code" defaultValue="+34">
                  {PHONE_PREFIXES.map(({ code, prefix }) => (
                    <option key={code} value={prefix}>
                      {code} {prefix}
                    </option>
                  ))}
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
              <Input
                name="phone"
                type="tel"
                autoComplete="tel-national"
                placeholder="612 345 678"
              />
            </Flex>
          </Field.Root>

          <Field.Root
            required
            disabled={busy}
            invalid={errors.nationality !== undefined}
            gridColumn="1 / -1"
          >
            <Field.Label>
              Nationality <Field.RequiredIndicator />
            </Field.Label>
            <NativeSelect.Root>
              <NativeSelect.Field name="nationality" defaultValue="" placeholder="Choose a country">
                {countries.map(({ code, name }) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
            <Field.ErrorText>{errors.nationality}</Field.ErrorText>
          </Field.Root>
        </Grid>

        <VStack alignItems="stretch" gap={3}>
          <Button type="submit" size="lg" loading={busy} w="full">
            Continue
          </Button>
          {busy && (
            <Text role="status" textAlign="center" fontSize="sm" color="fg.muted">
              Setting up your account…
            </Text>
          )}
        </VStack>
      </VStack>
    </form>
  );
}
