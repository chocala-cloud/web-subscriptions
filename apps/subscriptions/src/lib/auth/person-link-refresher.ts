import { createPersonLinkRefresher, type RefreshAttempt, sessionSchema } from '@repo/utils';

async function requestRefresh(): Promise<RefreshAttempt> {
  try {
    const response = await fetch('/api/auth/refresh', { method: 'POST', cache: 'no-store' });
    if (response.status === 401) {
      return { status: 'unauthenticated' };
    }
    if (!response.ok) {
      return { status: 'failed' };
    }
    const body = sessionSchema.safeParse(await response.json());
    return body.success ? { status: 'refreshed', session: body.data } : { status: 'failed' };
  } catch {
    return { status: 'failed' };
  }
}

// Module scope: a remount (Strict Mode, Fast Refresh) joins the run in flight instead of another
export const refreshUntilLinked = createPersonLinkRefresher({
  refresh: requestRefresh,
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
});
