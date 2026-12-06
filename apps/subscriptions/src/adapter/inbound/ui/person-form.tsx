'use client';

import type { CreatePersonOutputValue } from '@repo/core/onboarding';
import { Alert, Button, Field, Grid, Input, NativeSelect, Text, VStack } from '@repo/ui';
import { buildLoginPath, type Locale } from '@repo/utils';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { z } from 'zod';
import { ONBOARDING_ORGANIZATION_PATH, ONBOARDING_PATH } from '@/adapter/inbound/paths';
import type { Country } from '@/adapter/inbound/ui/countries';
import { createPersonFormSchema } from '@/adapter/inbound/ui/person-form-schema';
import { createPerson } from '@/composition/browser';
import { publicEnv } from '@/config/public-env';
import type { PersonFormTexts } from '@/i18n/dictionary';

type FieldName = 'firstName' | 'lastName' | 'email' | 'nationality';
type FieldErrors = Partial<Record<FieldName, string>>;

export interface PersonFormProps {
  defaultEmail: string;
  // Named on the server: Node's and the browser's ICU may name a country differently
  countries: Country[];
  // The app's language, stored with the person
  locale: Locale;
  texts: PersonFormTexts;
}

export function PersonForm({ defaultEmail, countries, locale, texts }: PersonFormProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);

  function settle({ status }: CreatePersonOutputValue) {
    if (status === 'created') {
      router.replace(ONBOARDING_ORGANIZATION_PATH);
    } else if (status === 'unauthenticated') {
      window.location.assign(
        buildLoginPath(ONBOARDING_PATH, { mock: publicEnv.NEXT_PUBLIC_MOCK_MODE })
      );
    } else {
      setFailure(texts.failures[status]);
      setBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = createPersonFormSchema(texts.validation).safeParse(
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
    setBusy(true);
    settle(await createPerson.handle({ ...parsed.data, locale }));
  }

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
              {texts.firstName} <Field.RequiredIndicator />
            </Field.Label>
            <Input name="firstName" autoComplete="given-name" placeholder="Ana" />
            <Field.ErrorText>{errors.firstName}</Field.ErrorText>
          </Field.Root>

          <Field.Root disabled={busy} invalid={errors.lastName !== undefined}>
            <Field.Label>{texts.lastName}</Field.Label>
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
              {texts.email} <Field.RequiredIndicator />
            </Field.Label>
            <Input name="email" type="email" autoComplete="email" defaultValue={defaultEmail} />
            {errors.email ? (
              <Field.ErrorText>{errors.email}</Field.ErrorText>
            ) : (
              <Field.HelperText>{texts.emailHelper}</Field.HelperText>
            )}
          </Field.Root>

          <Field.Root
            required
            disabled={busy}
            invalid={errors.nationality !== undefined}
            gridColumn="1 / -1"
          >
            <Field.Label>
              {texts.nationality} <Field.RequiredIndicator />
            </Field.Label>
            <NativeSelect.Root>
              <NativeSelect.Field
                name="nationality"
                defaultValue=""
                placeholder={texts.nationalityPlaceholder}
              >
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
            {texts.submit}
          </Button>
          {busy && (
            <Text role="status" textAlign="center" fontSize="sm" color="fg.muted">
              {texts.submitting}
            </Text>
          )}
        </VStack>
      </VStack>
    </form>
  );
}
