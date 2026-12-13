'use client';

import type { CreatePersonOutputValue } from '@repo/core/onboarding';
import { Alert, Button, Field, Grid, HStack, Input, NativeSelect, Text, VStack } from '@repo/ui';
import { buildLoginPath, type Locale } from '@repo/utils';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { z } from 'zod';
import { ONBOARDING_ORGANIZATION_PATH, ONBOARDING_PATH } from '@/adapter/inbound/paths';
import { type Country, type PhonePrefix, phonePrefixLabel } from '@/adapter/inbound/ui/countries';
import { createPersonFormSchema } from '@/adapter/inbound/ui/person-form-schema';
import {
  EMAIL_MAX_LENGTH,
  PERSON_NAME_MAX_LENGTH,
  PHONE_INPUT_MAX_LENGTH,
} from '@/adapter/inbound/ui/text-rules';
import { createPerson } from '@/composition/browser';
import { publicEnv } from '@/config/public-env';
import type { PersonFormTexts } from '@/i18n/dictionary';

type FieldName = 'firstName' | 'lastName' | 'email' | 'phoneNumber' | 'nationality';
type FieldErrors = Partial<Record<FieldName, string>>;

export interface PersonFormProps {
  // The account's: read-only, unless the prefill could not read it
  defaultEmail: string;
  // Named on the server: Node's and the browser's ICU may name a country differently
  countries: Country[];
  phonePrefixes: PhonePrefix[];
  // The app's language, stored with the person
  locale: Locale;
  texts: PersonFormTexts;
}

// The design's first prefix: Spain
const DEFAULT_PHONE_COUNTRY = 'ES';

export function PersonForm({
  defaultEmail,
  countries,
  phonePrefixes,
  locale,
  texts,
}: PersonFormProps) {
  const emailFromAccount = defaultEmail !== '';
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
      // Keyed by the form's fields, not by the details the schema turns them into
      const fieldErrors: Partial<Record<string, string[]>> = z.flattenError(
        parsed.error
      ).fieldErrors;
      setErrors({
        firstName: fieldErrors.firstName?.[0],
        lastName: fieldErrors.lastName?.[0],
        email: fieldErrors.email?.[0],
        phoneNumber: fieldErrors.phoneNumber?.[0] ?? fieldErrors.phonePrefix?.[0],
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
            <Input
              name="firstName"
              maxLength={PERSON_NAME_MAX_LENGTH}
              autoComplete="given-name"
              placeholder="Ana"
            />
            <Field.ErrorText>{errors.firstName}</Field.ErrorText>
          </Field.Root>

          <Field.Root disabled={busy} invalid={errors.lastName !== undefined}>
            <Field.Label>{texts.lastName}</Field.Label>
            <Input
              name="lastName"
              maxLength={PERSON_NAME_MAX_LENGTH}
              autoComplete="family-name"
              placeholder="García"
            />
            <Field.ErrorText>{errors.lastName}</Field.ErrorText>
          </Field.Root>

          <Field.Root
            required={!emailFromAccount}
            readOnly={emailFromAccount}
            disabled={busy}
            invalid={errors.email !== undefined}
            gridColumn="1 / -1"
          >
            <Field.Label>
              {texts.email} <Field.RequiredIndicator />
            </Field.Label>
            <Input
              name="email"
              type="email"
              maxLength={EMAIL_MAX_LENGTH}
              autoComplete="email"
              defaultValue={defaultEmail}
              _readOnly={{ bg: 'bg.subtle', color: 'fg.muted', cursor: 'default' }}
            />
            {errors.email ? (
              <Field.ErrorText>{errors.email}</Field.ErrorText>
            ) : (
              emailFromAccount && <Field.HelperText>{texts.emailHelper}</Field.HelperText>
            )}
          </Field.Root>

          <Field.Root
            required
            disabled={busy}
            invalid={errors.phoneNumber !== undefined}
            gridColumn="1 / -1"
          >
            <Field.Label>
              {texts.phone} <Field.RequiredIndicator />
            </Field.Label>
            <HStack w="full" gap={2} alignItems="start">
              <NativeSelect.Root w="128px" flexShrink={0}>
                <NativeSelect.Field
                  id="phonePrefix"
                  name="phonePrefix"
                  aria-label={texts.phonePrefix}
                  defaultValue={DEFAULT_PHONE_COUNTRY}
                >
                  {phonePrefixes.map((country) => (
                    <option key={country.code} value={country.code} title={country.name}>
                      {phonePrefixLabel(country)}
                    </option>
                  ))}
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
              <Input
                name="phoneNumber"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                maxLength={PHONE_INPUT_MAX_LENGTH}
                placeholder="612 345 678"
                flex="1"
              />
            </HStack>
            <Field.ErrorText>{errors.phoneNumber}</Field.ErrorText>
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
