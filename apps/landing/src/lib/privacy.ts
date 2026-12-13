// A natural person, no company (D10); both are public on /privacy (D16)
export const DATA_CONTROLLER = {
  name: 'Anderson Gonzalez',
  email: 'anderson.gonzalez@avila-labs.dev',
} as const;

export const PRIVACY_POLICY_UPDATED = '2026-12-13';

export const MICROSOFT_PRIVACY_URL = 'https://privacy.microsoft.com/privacystatement';

export type CookieKind = 'necessary' | 'analytics';

// Only what the PROD sites set, checked in each repo and on the live login (AVL-57). Microsoft's
// own cookies (MUID and the rest) never appear: Clarity syncs them only with ad storage granted
export const COOKIES = [
  { name: '__Host-avl-session', host: 'app.chocala.cloud', kind: 'necessary' },
  { name: '__Host-avl-login', host: 'app.chocala.cloud', kind: 'necessary' },
  { name: '__Host-avl-locale', host: 'app.chocala.cloud', kind: 'necessary' },
  { name: 'avl-consent', host: 'chocala.cloud', kind: 'necessary', subdomains: true },
  { name: 'cognito', host: 'auth.chocala.cloud', kind: 'necessary' },
  { name: 'XSRF-TOKEN', host: 'auth.chocala.cloud', kind: 'necessary' },
  { name: 'page-data', host: 'auth.chocala.cloud', kind: 'necessary' },
  { name: 'lang', host: 'auth.chocala.cloud', kind: 'necessary' },
  { name: '_clck', host: 'chocala.cloud', kind: 'analytics', subdomains: true },
  { name: '_clsk', host: 'chocala.cloud', kind: 'analytics', subdomains: true },
] as const satisfies readonly {
  name: string;
  host: string;
  kind: CookieKind;
  subdomains?: boolean;
}[];

export type CookieName = (typeof COOKIES)[number]['name'];
