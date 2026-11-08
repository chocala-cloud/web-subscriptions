export const LOGIN_PATH = '/api/auth/login';

export interface AuthUrls {
  signIn: string;
  signUp: string;
}

// `screen=signup` is the contract with cdk-bff-subscriptions /auth/login (opens Cognito's /signup)
export function buildAuthUrls(subscriptionsUrl: string, { mock }: { mock: boolean }): AuthUrls {
  const base = subscriptionsUrl.replace(/\/+$/, '');
  if (mock) {
    return { signIn: `${base}/`, signUp: `${base}/` };
  }
  return {
    signIn: `${base}${LOGIN_PATH}`,
    signUp: `${base}${LOGIN_PATH}?screen=signup`,
  };
}

export function buildLoginPath(returnTo: string): string {
  return `${LOGIN_PATH}?returnTo=${encodeURIComponent(returnTo)}`;
}
