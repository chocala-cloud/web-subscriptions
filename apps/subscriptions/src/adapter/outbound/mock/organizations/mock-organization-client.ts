import type {
  CreateOrganizationResult,
  OrganizationClient,
  OrganizationDraft,
} from '@repo/core/organizations';
import { createMockOrganization } from './mock-organization-actions';

// Browser side: the httpOnly session cookie and the store live on the server, behind the action
export class MockOrganizationClient implements OrganizationClient {
  async create(draft: OrganizationDraft): Promise<CreateOrganizationResult> {
    try {
      return await createMockOrganization(draft);
    } catch {
      return { status: 'failed' };
    }
  }
}
