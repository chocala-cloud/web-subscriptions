'use client';

import { Box, Button, Field, Grid, Input, NativeSelect, Text, VStack } from '@repo/ui';
import type { FormEvent, ReactNode } from 'react';
import type { Country } from '@/adapter/inbound/ui/countries';
import { INDUSTRIES, type OrganizationFormTexts } from '@/i18n/dictionary';

export interface Currency {
  code: string;
  name: string;
}

export interface OrganizationFormProps {
  countries: Country[];
  currencies: Currency[];
  texts: OrganizationFormTexts;
}

interface SectionProps {
  title: string;
  divided?: boolean;
  children: ReactNode;
}

function Section({ title, divided = false, children }: SectionProps) {
  return (
    <Box
      as="fieldset"
      minW={0}
      borderTopWidth={divided ? '1px' : 0}
      borderColor="border.default"
      pt={divided ? 6 : 0}
    >
      <Text as="legend" float="left" w="full" mb={4} fontWeight="semibold" color="fg.default">
        {title}
      </Text>
      <Grid
        clear="both"
        templateColumns={{ base: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }}
        columnGap={4}
        rowGap={5}
      >
        {children}
      </Grid>
    </Box>
  );
}

interface SelectFieldProps {
  label: string;
  name: string;
  placeholder?: string;
  defaultValue?: string;
  helperText?: string;
  options: readonly { value: string; label: string }[];
}

function SelectField({
  label,
  name,
  placeholder,
  defaultValue = '',
  helperText,
  options,
}: SelectFieldProps) {
  return (
    <Field.Root required>
      <Field.Label>
        {label} <Field.RequiredIndicator />
      </Field.Label>
      <NativeSelect.Root>
        <NativeSelect.Field name={name} defaultValue={defaultValue} placeholder={placeholder}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
      {helperText && <Field.HelperText>{helperText}</Field.HelperText>}
    </Field.Root>
  );
}

interface TextFieldProps {
  label: string;
  name: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  helperText?: string;
  wide?: boolean;
}

function TextField({
  label,
  name,
  required = false,
  placeholder,
  autoComplete,
  helperText,
  wide = false,
}: TextFieldProps) {
  return (
    <Field.Root required={required} gridColumn={wide ? '1 / -1' : undefined}>
      <Field.Label>
        {label} {required && <Field.RequiredIndicator />}
      </Field.Label>
      <Input name={name} placeholder={placeholder} autoComplete={autoComplete} />
      {helperText && <Field.HelperText>{helperText}</Field.HelperText>}
    </Field.Root>
  );
}

// Visual only: creating the organization is wired with its API
export function OrganizationForm({ countries, currencies, texts }: OrganizationFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <VStack alignItems="stretch" gap={8}>
        <VStack alignItems="stretch" gap={6}>
          <Section title={texts.company}>
            <TextField
              label={texts.name}
              name="name"
              required
              placeholder="Acme Iberia S.L."
              autoComplete="organization"
              wide
            />
            <SelectField
              label={texts.industry}
              name="industry"
              placeholder={texts.industryPlaceholder}
              options={INDUSTRIES.map((value) => ({ value, label: texts.industries[value] }))}
            />
            <SelectField
              label={texts.currency}
              name="currency"
              defaultValue="EUR"
              helperText={texts.currencyHelper}
              options={currencies.map(({ code, name }) => ({
                value: code,
                label: `${code} · ${name}`,
              }))}
            />
            <TextField
              label={texts.registrationNumber}
              name="registrationNumber"
              required
              placeholder="B12345678"
              helperText={texts.registrationNumberHelper}
            />
            <TextField
              label={texts.vatNumber}
              name="vatNumber"
              required
              placeholder="ESB12345678"
              helperText={texts.vatNumberHelper}
            />
          </Section>

          <Section title={texts.address} divided>
            <TextField
              label={texts.street}
              name="street"
              required
              placeholder="Carrer de Mallorca 123, 2º 1ª"
              autoComplete="street-address"
              wide
            />
            <TextField
              label={texts.city}
              name="city"
              required
              placeholder="Barcelona"
              autoComplete="address-level2"
            />
            <TextField
              label={texts.region}
              name="region"
              placeholder="Barcelona"
              autoComplete="address-level1"
            />
            <TextField
              label={texts.postalCode}
              name="postalCode"
              required
              placeholder="08036"
              autoComplete="postal-code"
            />
            <SelectField
              label={texts.country}
              name="country"
              defaultValue="ES"
              options={countries.map(({ code, name }) => ({ value: code, label: name }))}
            />
          </Section>
        </VStack>

        <VStack alignItems="stretch" gap={4}>
          <Button type="submit" size="lg" w="full">
            {texts.submit}
          </Button>
          <Text textAlign="center" fontSize="sm" color="fg.muted">
            {texts.footer}
          </Text>
        </VStack>
      </VStack>
    </form>
  );
}
