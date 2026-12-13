'use client';

import { type Category, type Plan, startingValues, type Value } from '@repo/core/catalog';
import {
  type CreateOrganizationOutputValue,
  isValidSlug,
  proposeSlug,
} from '@repo/core/organizations';
import { Alert, Button, Field, HStack, Input, NativeSelect, Text, VStack } from '@repo/ui';
import { buildLoginPath } from '@repo/utils';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import {
  ONBOARDING_DONE_PATH,
  ONBOARDING_PATH,
  ONBOARDING_PERSON_PATH,
} from '@/adapter/inbound/paths';
import { FreePlanLimit } from '@/adapter/inbound/ui/free-plan-limit';
import { rememberJustCreated } from '@/adapter/inbound/ui/just-created';
import { KindPicker } from '@/adapter/inbound/ui/kind-picker';
import {
  createOrganizationFormSchema,
  normalizeSlugInput,
} from '@/adapter/inbound/ui/organization-form-schema';
import {
  isSlugRefused,
  OrganizationSlugField,
  type SlugCheck,
} from '@/adapter/inbound/ui/organization-slug-field';
import { ORGANIZATION_NAME_MAX_LENGTH } from '@/adapter/inbound/ui/text-rules';
import { detectTimeZone, type TimeZoneOption, withTimeZone } from '@/adapter/inbound/ui/time-zones';
import { LineIcon } from '@/components/line-icon';
import { checkSlug, createOrganization } from '@/composition/browser';
import { publicEnv } from '@/config/public-env';
import type { OrganizationFormTexts } from '@/i18n/dictionary';
import { emphasis, fill } from '@/i18n/fill';

// Waits for the person to stop typing: the API limits the slug check only by its stage
const SLUG_CHECK_DELAY_MS = 300;

type FieldName = 'name' | 'slug' | 'kind' | 'timeZone';
type FieldErrors = Partial<Record<FieldName, string>>;

// The first issue of each kindDetails.<key>, keyed by the question
function detailErrorsOf(error: z.ZodError): Record<string, string> {
  const found: Record<string, string> = {};
  for (const { path, message } of error.issues) {
    const [field, key] = path;
    if (field === 'kindDetails' && typeof key === 'string') {
      found[key] ??= message;
    }
  }
  return found;
}

export interface OrganizationFormProps {
  categories: Category[];
  values: Value[];
  freePlan: Plan | null;
  // Listed and labelled on the server; the browser adds its own zone if the list lacks it
  timeZones: TimeZoneOption[];
  texts: OrganizationFormTexts;
}

export function OrganizationForm({
  categories,
  values,
  freePlan,
  timeZones,
  texts,
}: OrganizationFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [check, setCheck] = useState<SlugCheck | null>(null);
  const [category, setCategory] = useState('');
  const [kind, setKind] = useState('');
  const [details, setDetails] = useState<Record<string, string>>({});
  const [timeZone, setTimeZone] = useState('');
  const [browserZone, setBrowserZone] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [detailErrors, setDetailErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [limitReached, setLimitReached] = useState(false);

  // After mount: the server cannot know the browser's zone, and the first render must match it
  useEffect(() => {
    const zone = detectTimeZone();
    setBrowserZone(zone);
    setTimeZone((current) => current || zone);
  }, []);

  useEffect(() => {
    if (slug === '') {
      setCheck(null);
      return;
    }
    if (!isValidSlug(slug)) {
      setCheck({ slug, result: { status: 'invalid' } });
      return;
    }
    let current = true;
    setCheck({ slug, result: null });
    const timer = setTimeout(async () => {
      const result = await checkSlug.handle(slug);
      if (current) {
        setCheck({ slug, result });
      }
    }, SLUG_CHECK_DELAY_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [slug]);

  const zones = useMemo(() => withTimeZone(timeZones, browserZone), [timeZones, browserZone]);
  const offered = useMemo(
    () => (freePlan && kind ? startingValues(values, category, kind, freePlan.code) : []),
    [values, category, kind, freePlan]
  );

  // An error goes as soon as its field changes; the address too when it follows the name
  function changeName(value: string) {
    setName(value);
    if (slugEdited) {
      setErrors(({ name: _, ...rest }) => rest);
    } else {
      setSlug(proposeSlug(value));
      setErrors(({ name: _, slug: __, ...rest }) => rest);
    }
  }

  // Emptied, the address follows the name again
  function changeSlug(value: string) {
    const normalized = normalizeSlugInput(value);
    setSlug(normalized);
    setSlugEdited(normalized !== '');
    setErrors(({ slug: _, ...rest }) => rest);
  }

  function pickSuggestion(suggestion: string) {
    setSlug(suggestion);
    setSlugEdited(true);
  }

  // Another kind asks other questions: their errors go with them
  function changeKind(code: string) {
    setKind(code);
    setDetailErrors({});
  }

  function changeCategory(code: string) {
    setCategory(code);
    changeKind(categories.find((item) => item.code === code)?.kinds[0]?.code ?? '');
    setErrors(({ kind: _, ...rest }) => rest);
  }

  function changeDetail(key: string, value: string) {
    setDetails((current) => ({ ...current, [key]: value }));
    setDetailErrors(({ [key]: _, ...rest }) => rest);
  }

  function settle(result: CreateOrganizationOutputValue) {
    switch (result.status) {
      case 'created':
        rememberJustCreated(result.organization);
        router.replace(ONBOARDING_DONE_PATH);
        return;
      case 'person-missing':
        router.replace(ONBOARDING_PERSON_PATH);
        return;
      case 'unauthenticated':
        window.location.assign(
          buildLoginPath(ONBOARDING_PATH, { mock: publicEnv.NEXT_PUBLIC_MOCK_MODE })
        );
        return;
      case 'limit-reached':
        setLimitReached(true);
        break;
      case 'slug-taken':
        setCheck({ slug, result: { status: 'taken', suggestions: result.suggestions } });
        break;
      case 'slug-invalid':
        setCheck({ slug, result: { status: 'invalid' } });
        break;
      case 'slug-reserved':
        setCheck({ slug, result: { status: 'reserved' } });
        break;
      default:
        setFailure(texts.failures[result.status]);
    }
    setBusy(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = createOrganizationFormSchema(texts, kind).safeParse({
      name,
      slug,
      kind,
      timeZone,
      kindDetails: details,
    });
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      setErrors({
        name: fieldErrors.name?.[0],
        slug: fieldErrors.slug?.[0],
        kind: fieldErrors.kind?.[0],
        timeZone: fieldErrors.timeZone?.[0],
      });
      setDetailErrors(detailErrorsOf(parsed.error));
      return;
    }
    setErrors({});
    setDetailErrors({});
    if (isSlugRefused(check, slug)) {
      return;
    }

    setFailure(null);
    setBusy(true);
    settle(await createOrganization.handle(parsed.data));
  }

  if (limitReached) {
    return <FreePlanLimit texts={texts.limit} />;
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <VStack alignItems="stretch" gap={8}>
        {failure && <Alert message={failure} />}

        <VStack alignItems="stretch" gap={7}>
          <Field.Root required disabled={busy} invalid={errors.name !== undefined}>
            <Field.Label>
              {texts.name} <Field.RequiredIndicator />
            </Field.Label>
            <Input
              name="name"
              value={name}
              maxLength={ORGANIZATION_NAME_MAX_LENGTH}
              autoComplete="organization"
              placeholder={texts.namePlaceholder}
              onChange={(event) => changeName(event.target.value)}
            />
            {errors.name ? (
              <Field.ErrorText>{errors.name}</Field.ErrorText>
            ) : (
              <Field.HelperText>{texts.nameHelper}</Field.HelperText>
            )}
          </Field.Root>

          <OrganizationSlugField
            slug={slug}
            check={check}
            error={errors.slug}
            disabled={busy}
            texts={texts}
            onChange={changeSlug}
            onPick={pickSuggestion}
          />

          <KindPicker
            categories={categories}
            values={offered}
            freePlan={freePlan}
            category={category}
            kind={kind}
            details={details}
            detailErrors={detailErrors}
            error={errors.kind}
            disabled={busy}
            texts={texts}
            onCategoryChange={changeCategory}
            onKindChange={changeKind}
            onDetailChange={changeDetail}
          />

          <Field.Root required disabled={busy} invalid={errors.timeZone !== undefined}>
            <Field.Label>
              {texts.timeZone} <Field.RequiredIndicator />
            </Field.Label>
            <NativeSelect.Root>
              <NativeSelect.Field
                name="timeZone"
                value={timeZone}
                onChange={(event) => {
                  setTimeZone(event.target.value);
                  setErrors(({ timeZone: _, ...rest }) => rest);
                }}
              >
                {timeZone === '' && <option value="" disabled />}
                {zones.map(({ zone, label }) => (
                  <option key={zone} value={zone}>
                    {label}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
            {errors.timeZone ? (
              <Field.ErrorText>{errors.timeZone}</Field.ErrorText>
            ) : (
              <Field.HelperText>{texts.timeZoneHelper}</Field.HelperText>
            )}
          </Field.Root>
        </VStack>

        {freePlan && (
          <HStack
            alignItems="start"
            gap={3}
            px={4}
            py="14px"
            borderRadius="xl"
            bg="accent.subtle"
            color="fg.default"
          >
            <LineIcon name="info" size={20} color="accent.fg" mt="1px" />
            <Text fontSize="sm">
              {emphasis(
                fill(texts.freePlan, {
                  people: freePlan.entitlements.maxPeople,
                  kudos: freePlan.entitlements.kudosCap,
                })
              ).map(({ text, strong }) =>
                strong ? (
                  <Text as="strong" key={text} fontWeight="bold">
                    {text}
                  </Text>
                ) : (
                  text
                )
              )}
            </Text>
          </HStack>
        )}

        <VStack alignItems="stretch" gap={4}>
          <Button type="submit" size="lg" loading={busy} w="full">
            {texts.submit}
          </Button>
          {busy && (
            <Text role="status" textAlign="center" fontSize="sm" color="fg.muted">
              {texts.submitting}
            </Text>
          )}
          <Text textAlign="center" fontSize="sm" color="fg.muted">
            {texts.footer}
          </Text>
        </VStack>
      </VStack>
    </form>
  );
}
