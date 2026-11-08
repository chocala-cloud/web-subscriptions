import 'server-only';
import { buildLoginPath, type Session } from '@repo/utils';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { sessionService } from '@/lib/services/session-service';

export async function requireSession(returnTo: string): Promise<Session> {
  const session = await sessionService.getSession((await headers()).get('cookie'));
  if (session === null) {
    redirect(buildLoginPath(returnTo));
  }
  return session;
}
