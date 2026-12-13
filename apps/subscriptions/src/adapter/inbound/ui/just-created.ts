import type { Organization } from '@repo/core/organizations';

// Memory of this tab, never stored: the list of organizations lags the creation by a moment,
// so the done screen shows the 201 body until a reload, when the list has it
let justCreated: Organization | null = null;

export function rememberJustCreated(organization: Organization): void {
  justCreated = organization;
}

export function recallJustCreated(): Organization | null {
  return justCreated;
}
