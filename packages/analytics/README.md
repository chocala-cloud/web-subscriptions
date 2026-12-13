# @repo/analytics

Microsoft Clarity behind one consent, shared by the landing and the app. It measures behaviour only:
nobody is identified or tagged, and the app masks all of its text in the browser.

| Export | Runtime | Purpose |
|---|---|---|
| `AnalyticsConsent` | Client | Starts Clarity without cookies, then sends the saved choice or opens the banner |
| `CookiePreferencesButton` | Client | Footer button that reopens the banner |
| `ANALYTICS_TEXTS` | Server-safe | The banner and footer texts per locale, and the policy's name |
| `CONSENT_COOKIE`, `CONSENT_VERSION` | Server-safe | `avl-consent` and the version that makes everyone choose again |

## The consent cookie

`avl-consent` holds `{ v, choice, savedAt }` for 270 days (Clarity honours a consent for 9 months),
with `Path=/`, `SameSite=Lax`, `Secure` over HTTPS and `Domain=<zone>` when the app passes
`cookieDomain` (`NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN`, set by CDK). A choice on `chocala.cloud` then
reaches `app.chocala.cloud`.

It is the one cookie of the project that JavaScript reads: the landing is static and has no server to
write it. It is not `__Host-`, because that prefix forbids `Domain`.

- Another `v` counts as no choice: raise `CONSENT_VERSION` when what people consent to changes.
- Global Privacy Control counts as a rejection, and the banner does not open.
- Clarity always gets `ad_Storage: 'denied'`.

## Usage

```tsx
// In the root layout, only when there is a Clarity project
<AnalyticsConsent
  clarityProjectId={clarityProjectId}
  cookieDomain={env.NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN}
  privacyHref="/privacy"
  locale={locale}
/>
```

Only `src/clarity.ts` imports `@microsoft/clarity`, and no code calls `identify` or `setTag`:
`src/__tests__/architecture/analytics.test.ts` checks both across every app and package.
