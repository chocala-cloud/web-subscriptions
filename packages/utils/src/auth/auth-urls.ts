export const LOGIN_PATH = '/api/auth/login';
export const LOGOUT_PATH = '/api/auth/logout';
// Served by apps/subscriptions itself, and only in a mock build
export const MOCK_LOGIN_PATH = '/mock/login';

export interface AuthUrls {
  signIn: string;
  signUp: string;
}

export interface LoginPathOptions {
  mock?: boolean;
}

// `screen=signup` is the contract with cdk-bff-subscriptions /auth/login (opens Cognito's /signup)
export function buildAuthUrls(subscriptionsUrl: string, { mock }: { mock: boolean }): AuthUrls {
  const base = subscriptionsUrl.replace(/\/+$/, '');
  if (mock) {
    // The mock has no sign-up: the fake user only signs in
    return { signIn: `${base}${MOCK_LOGIN_PATH}`, signUp: `${base}${MOCK_LOGIN_PATH}` };
  }
  return {
    signIn: `${base}${LOGIN_PATH}`,
    signUp: `${base}${LOGIN_PATH}?screen=signup`,
  };
}

export function buildLoginPath(returnTo: string, { mock = false }: LoginPathOptions = {}): string {
  return `${mock ? MOCK_LOGIN_PATH : LOGIN_PATH}?returnTo=${encodeURIComponent(returnTo)}`;
}
