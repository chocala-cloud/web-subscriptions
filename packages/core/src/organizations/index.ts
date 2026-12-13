export {
  COMPANY_SIZES,
  type KindDetailField,
  kindDetailFields,
} from './domain/model/kind-details';
export type {
  KindDetails,
  Organization,
  OrganizationDraft,
} from './domain/model/organization';
export { isValidSlug, proposeSlug, SLUG_MAX_LENGTH, SLUG_MIN_LENGTH } from './domain/model/slug';
export type { CheckSlugOutputValue, CheckSlugPort } from './domain/port/inbound/check-slug-port';
export type {
  CreateOrganizationOutputValue,
  CreateOrganizationPort,
} from './domain/port/inbound/create-organization-port';
export type { MyOrganizationsClient } from './domain/port/outbound/my-organizations-client';
export type {
  CreateOrganizationResult,
  OrganizationClient,
} from './domain/port/outbound/organization-client';
export type { SlugCheckResult, SlugClient } from './domain/port/outbound/slug-client';
export { CheckSlugUseCase } from './domain/usecase/check-slug-use-case';
export { CreateOrganizationUseCase } from './domain/usecase/create-organization-use-case';
