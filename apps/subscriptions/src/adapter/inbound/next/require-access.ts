import 'server-only';
import type { Session } from '@repo/core/session';
import { buildLoginPath } from '@repo/utils';
import { redirect } from 'next/navigation';
import { HOME_PATH, ONBOARDING_PATH } from '@/adapter/inbound/paths';
import { getServerUseCases } from '@/composition/server';

export async function requirePerson(returnTo: string): Promise<Session> {
  const access = await (await getServerUseCases()).resolveAccess.handle();
  if (access.step === 'login') {
    redirect(buildLoginPath(returnTo));
  }
  if (access.step === 'onboarding') {
    redirect(ONBOARDING_PATH);
  }
  return access.session;
}

export async function requireOnboarding(): Promise<void> {
  const access = await (await getServerUseCases()).resolveAccess.handle();
  if (access.step === 'login') {
    redirect(buildLoginPath(ONBOARDING_PATH));
  }
  if (access.step === 'ready') {
    redirect(HOME_PATH);
  }
}
