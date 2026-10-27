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
    signIn: `${base}/api/auth/login`,
    signUp: `${base}/api/auth/login?screen=signup`,
  };
}
