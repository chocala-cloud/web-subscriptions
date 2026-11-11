import { CreatePersonUseCase } from '@repo/core/onboarding';
import { RefreshUntilPersonLinkedUseCase } from '@repo/core/session';
import { BffPersonClient } from '@/adapter/outbound/bff/bff-person-client';
import { BffSessionRefreshClient } from '@/adapter/outbound/bff/bff-session-refresh-client';

// Module scope: one instance per page, so a remount joins the run in flight instead of another
export const refreshUntilPersonLinked = new RefreshUntilPersonLinkedUseCase(
  new BffSessionRefreshClient(),
  (ms) => new Promise((resolve) => setTimeout(resolve, ms))
);

export const createPerson = new CreatePersonUseCase(
  new BffPersonClient(),
  refreshUntilPersonLinked
);
