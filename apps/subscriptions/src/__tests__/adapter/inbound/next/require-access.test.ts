import type { ResolveAccessOutputValue } from '@repo/core/onboarding';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  redirectToCurrentStep,
  requireOnboardingStep,
} from '@/adapter/inbound/next/require-access';

const { Redirected, env, handle, redirect } = vi.hoisted(() => {
  class Redirected extends Error {}
  return {
    Redirected,
    env: { NEXT_PUBLIC_MOCK_MODE: false },
    handle: vi.fn<() => Promise<ResolveAccessOutputValue>>(),
    redirect: vi.fn((url: string): never => {
      throw new Redirected(url);
    }),
  };
});

vi.mock('next/navigation', () => ({ redirect }));
vi.mock('@/config/env', () => ({ env }));
vi.mock('@/composition/server', () => ({
  getServerUseCases: async () => ({ resolveAccess: { handle } }),
}));

const resolvingTo = (access: ResolveAccessOutputValue) => handle.mockResolvedValue(access);

beforeEach(() => {
  vi.clearAllMocks();
  env.NEXT_PUBLIC_MOCK_MODE = false;
});

describe('requireOnboardingStep', () => {
  it('sends a visitor without a session to the login, back to the step', async () => {
    resolvingTo({ step: 'login' });

    await expect(requireOnboardingStep('organization')).rejects.toThrow(Redirected);
    expect(redirect).toHaveBeenCalledWith('/api/auth/login?returnTo=%2Fonboarding%2Forganization');
  });

  it.each([
    ['person', 'organization', '/onboarding/organization'],
    ['organization', 'person', '/onboarding/person'],
  ] as const)('sends a session on the %s page to its %s step', async (page, step, path) => {
    resolvingTo({ step });

    await expect(requireOnboardingStep(page)).rejects.toThrow(Redirected);
    expect(redirect).toHaveBeenCalledWith(path);
  });

  it('lets a session through on its own step', async () => {
    resolvingTo({ step: 'person' });

    await expect(requireOnboardingStep('person')).resolves.toBeUndefined();
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe('redirectToCurrentStep', () => {
  it('sends a visitor without a session to the login, back to the page', async () => {
    resolvingTo({ step: 'login' });

    await expect(redirectToCurrentStep('/')).rejects.toThrow(Redirected);
    expect(redirect).toHaveBeenCalledWith('/api/auth/login?returnTo=%2F');
  });

  it.each([
    ['person', '/onboarding/person'],
    ['organization', '/onboarding/organization'],
  ] as const)('sends a session on the %s step to its page', async (step, path) => {
    resolvingTo({ step });

    await expect(redirectToCurrentStep('/onboarding')).rejects.toThrow(Redirected);
    expect(redirect).toHaveBeenCalledWith(path);
  });
});

describe('in mock mode', () => {
  it.each([
    [
      'a step',
      () => requireOnboardingStep('person'),
      '/mock/login?returnTo=%2Fonboarding%2Fperson',
    ],
    ['a page', () => redirectToCurrentStep('/'), '/mock/login?returnTo=%2F'],
  ])('sends a visitor without a session on %s to the mock login', async (_case, run, path) => {
    env.NEXT_PUBLIC_MOCK_MODE = true;
    resolvingTo({ step: 'login' });

    await expect(run()).rejects.toThrow(Redirected);
    expect(redirect).toHaveBeenCalledWith(path);
  });
});
