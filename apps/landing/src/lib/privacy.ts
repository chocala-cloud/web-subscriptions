// A natural person, no company (D10); both are public on /privacy (D16)
export const DATA_CONTROLLER = {
  name: 'Anderson Gonzalez',
  email: 'anderson.gonzalez@avila-labs.dev',
} as const;

export const PRIVACY_POLICY_UPDATED = '2026-12-06';

export const MICROSOFT_PRIVACY_URL = 'https://privacy.microsoft.com/privacystatement';

// As Microsoft lists them, without expiry: learn.microsoft.com/en-us/clarity/setup-and-installation/cookie-list
export const CLARITY_COOKIES = [
  { name: '_clck', party: 'first' },
  { name: '_clsk', party: 'first' },
  { name: 'CLID', party: 'third' },
  { name: 'ANONCHK', party: 'third' },
  { name: 'MR', party: 'third' },
  { name: 'MUID', party: 'third' },
  { name: 'SM', party: 'third' },
] as const;

export type ClarityCookie = (typeof CLARITY_COOKIES)[number]['name'];
