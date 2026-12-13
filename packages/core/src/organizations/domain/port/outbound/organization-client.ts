import type { Organization, OrganizationDraft } from '../../model/organization';

export type CreateOrganizationResult =
  | { status: 'created'; organization: Organization }
  | { status: 'slug-taken'; suggestions: string[] }
  | {
      status:
        | 'slug-invalid'
        | 'slug-reserved'
        | 'rejected'
        | 'limit-reached'
        | 'person-missing'
        | 'unauthenticated'
        | 'failed';
    };

export interface OrganizationClient {
  create(draft: OrganizationDraft): Promise<CreateOrganizationResult>;
}
