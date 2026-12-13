import { test as base, expect } from '@playwright/test';

export type ConsentChoice = 'granted' | 'denied';

// The cookie a choice leaves, on the landing or here (packages/analytics/src/consent.ts)
export const consentCookie = (choice: ConsentChoice, url: string) => ({
  name: 'avl-consent',
  value: encodeURIComponent(JSON.stringify({ v: 2, choice, savedAt: new Date().toISOString() })),
  url,
});

// The mock build measures with a fake Clarity project (build:mock): nothing may reach Microsoft.
// A choice is saved up front so the banner never covers a form; consent.spec.ts starts without one
export const test = base.extend<{ consent: ConsentChoice | null }>({
  consent: ['denied', { option: true }],
  context: async ({ context, consent, baseURL }, use) => {
    await context.route(/^https:\/\/www\.clarity\.ms\//, (route) =>
      route.fulfill({ contentType: 'text/javascript', body: '' })
    );
    if (consent && baseURL) {
      await context.addCookies([consentCookie(consent, baseURL)]);
    }
    await use(context);
  },
});

export { expect };
