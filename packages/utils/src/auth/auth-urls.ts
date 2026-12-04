import { LOCALE_QUERY_PARAM, type Locale } from '../i18n/locales';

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

export interface AuthUrlsOptions {
  mock: boolean;
  locale: Locale;
}

// `screen=signup` is the contract with cdk-bff-subscriptions /auth/login (opens Cognito's /signup);
// returnTo lands on the app with the landing's language, which the app keeps in a cookie
export function buildAuthUrls(
  subscriptionsUrl: string,
  { mock, locale }: AuthUrlsOptions
): AuthUrls {
  const base = subscriptionsUrl.replace(/\/+$/, '');
  const returnTo = `returnTo=${encodeURIComponent(`/?${LOCALE_QUERY_PARAM}=${locale}`)}`;
  if (mock) {
    // The mock has no sign-up: the fake user only signs in
    const login = `${base}${MOCK_LOGIN_PATH}?${returnTo}`;
    return { signIn: login, signUp: login };
  }
  return {
    signIn: `${base}${LOGIN_PATH}?${returnTo}`,
    signUp: `${base}${LOGIN_PATH}?screen=signup&${returnTo}`,
  };
}

export function buildLoginPath(returnTo: string, { mock = false }: LoginPathOptions = {}): string {
  return `${mock ? MOCK_LOGIN_PATH : LOGIN_PATH}?returnTo=${encodeURIComponent(returnTo)}`;
}
