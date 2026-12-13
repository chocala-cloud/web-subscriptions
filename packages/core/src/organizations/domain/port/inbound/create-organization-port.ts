import type { OrganizationDraft } from '../../model/organization';
import type { CreateOrganizationResult } from '../outbound/organization-client';

export type CreateOrganizationOutputValue = CreateOrganizationResult;

export interface CreateOrganizationPort {
  handle(draft: OrganizationDraft): Promise<CreateOrganizationOutputValue>;
}
