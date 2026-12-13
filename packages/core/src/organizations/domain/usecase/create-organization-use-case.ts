import { kindDetailFields } from '../model/kind-details';
import type { KindDetails, OrganizationDraft } from '../model/organization';
import { isValidSlug } from '../model/slug';
import type {
  CreateOrganizationOutputValue,
  CreateOrganizationPort,
} from '../port/inbound/create-organization-port';
import type { OrganizationClient } from '../port/outbound/organization-client';

export class CreateOrganizationUseCase implements CreateOrganizationPort {
  constructor(private readonly organizationClient: OrganizationClient) {}

  async handle(draft: OrganizationDraft): Promise<CreateOrganizationOutputValue> {
    if (!isValidSlug(draft.slug)) {
      return { status: 'slug-invalid' };
    }
    return this.organizationClient.create({
      ...draft,
      name: draft.name.trim(),
      kindDetails: answered(draft.kind, draft.kindDetails),
    });
  }
}

// The API refuses a blank answer and a key of another kind: both are left out
function answered(kind: string, details: KindDetails): KindDetails {
  const keys = new Set(kindDetailFields(kind).map(({ key }) => key));
  return Object.fromEntries(
    Object.entries(details)
      .map(([key, value]) => [key, value.trim()] as const)
      .filter(([key, value]) => keys.has(key) && value !== '')
  );
}
