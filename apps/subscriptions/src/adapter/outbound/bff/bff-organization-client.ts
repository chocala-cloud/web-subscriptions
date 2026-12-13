import type {
  CreateOrganizationResult,
  OrganizationClient,
  OrganizationDraft,
} from '@repo/core/organizations';
import { errorBodySchema, organizationBodySchema } from './bodies';

type PlainStatus = Exclude<
  CreateOrganizationResult,
  { status: 'created' | 'slug-taken' }
>['status'];

// The 400 and 403 codes of POST /v1/organizations (cdk-modulith-core)
const BY_CODE: Readonly<Record<string, PlainStatus>> = {
  slug_invalid: 'slug-invalid',
  slug_reserved: 'slug-reserved',
  invalid_request_body: 'rejected',
  person_not_found: 'person-missing',
  organization_limit_reached: 'limit-reached',
};

// Browser side, through the proxy
export class BffOrganizationClient implements OrganizationClient {
  async create(draft: OrganizationDraft): Promise<CreateOrganizationResult> {
    try {
      const response = await fetch('/api/v1/organizations', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(draft),
        cache: 'no-store',
      });
      if (response.status === 401) {
        return { status: 'unauthenticated' };
      }
      const body: unknown = await response.json().catch(() => null);
      if (response.status === 201) {
        const organization = organizationBodySchema.safeParse(body);
        return organization.success
          ? { status: 'created', organization: organization.data }
          : { status: 'failed' };
      }
      return readError(response.status, body);
    } catch {
      return { status: 'failed' };
    }
  }
}

// A 403 without a code is the WAF's origin check, not the API: a failure
function readError(status: number, body: unknown): CreateOrganizationResult {
  const error = errorBodySchema.safeParse(body);
  if (!error.success) {
    return { status: 'failed' };
  }
  if (status === 409 && error.data.code === 'slug_taken') {
    return { status: 'slug-taken', suggestions: error.data.suggestions };
  }
  const known = BY_CODE[error.data.code];
  if ((status === 400 || status === 403) && known !== undefined) {
    return { status: known };
  }
  return { status: 'failed' };
}
