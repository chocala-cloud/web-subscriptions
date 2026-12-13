import Clarity from '@microsoft/clarity';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnalyticsConsent, CookiePreferencesButton } from '../analytics-consent';
import { CONSENT_COOKIE, consentCookie, readConsent } from '../consent';
import { render, screen } from './test-utils';

vi.mock('@microsoft/clarity', () => ({ default: { init: vi.fn(), consentV2: vi.fn() } }));

const PROPS = { clarityProjectId: 'abc123', privacyHref: '/en/privacy', locale: 'en' } as const;

const banner = () => screen.queryByRole('region', { name: 'Cookie preferences' });

const saved = () => readConsent(document.cookie, false);

const writeCookie = (cookie: string) => {
  // biome-ignore lint/suspicious/noDocumentCookie: the banner reads document.cookie, so the tests write it
  document.cookie = cookie;
};

const setGlobalPrivacyControl = (value: boolean | undefined) =>
  Object.defineProperty(navigator, 'globalPrivacyControl', { value, configurable: true });

describe('AnalyticsConsent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    writeCookie(`${CONSENT_COOKIE}=; Path=/; Max-Age=0`);
    setGlobalPrivacyControl(undefined);
    vi.restoreAllMocks();
  });

  it('starts Clarity cookieless and asks when nothing is saved', () => {
    render(<AnalyticsConsent {...PROPS} />);

    expect(Clarity.init).toHaveBeenCalledWith('abc123');
    expect(Clarity.consentV2).not.toHaveBeenCalled();
    expect(banner()).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute(
      'href',
      '/en/privacy'
    );
  });

  it('speaks the language it is given', () => {
    render(<AnalyticsConsent {...PROPS} locale="es" />);

    expect(screen.getByRole('region', { name: 'Preferencias de cookies' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rechazar' })).toBeInTheDocument();
  });

  it('offers both choices with the same look, so rejecting is as easy as accepting', () => {
    render(<AnalyticsConsent {...PROPS} />);

    expect(screen.getByRole('button', { name: 'Reject' }).className).toBe(
      screen.getByRole('button', { name: 'Accept' }).className
    );
  });

  it('does not ask again once a choice is saved, and tells Clarity', () => {
    writeCookie(consentCookie('granted', { secure: false }));

    render(<AnalyticsConsent {...PROPS} />);

    expect(banner()).not.toBeInTheDocument();
    expect(Clarity.consentV2).toHaveBeenCalledWith({
      ad_Storage: 'denied',
      analytics_Storage: 'granted',
    });
  });

  it.each([
    ['Reject', 'denied'],
    ['Accept', 'granted'],
  ] as const)('saves %s in the shared cookie and tells Clarity', async (button, choice) => {
    render(<AnalyticsConsent {...PROPS} />);

    await userEvent.click(screen.getByRole('button', { name: button }));

    expect(banner()).not.toBeInTheDocument();
    expect(saved()).toBe(choice);
    expect(Clarity.consentV2).toHaveBeenCalledWith({
      ad_Storage: 'denied',
      analytics_Storage: choice,
    });
  });

  it('writes the cookie on the zone it is given', async () => {
    const write = vi.spyOn(Document.prototype, 'cookie', 'set');
    render(<AnalyticsConsent {...PROPS} cookieDomain="chocala.cloud" />);

    await userEvent.click(screen.getByRole('button', { name: 'Reject' }));

    expect(write).toHaveBeenCalledWith(expect.stringMatching(/; Domain=chocala\.cloud$/));
  });

  it('takes Global Privacy Control as a rejection and does not ask (D6)', () => {
    setGlobalPrivacyControl(true);

    render(<AnalyticsConsent {...PROPS} />);

    expect(banner()).not.toBeInTheDocument();
    expect(Clarity.consentV2).toHaveBeenCalledWith({
      ad_Storage: 'denied',
      analytics_Storage: 'denied',
    });
  });

  it('opens again from the cookie preferences button', async () => {
    writeCookie(consentCookie('denied', { secure: false }));
    render(
      <>
        <AnalyticsConsent {...PROPS} />
        <CookiePreferencesButton locale="en" />
      </>
    );
    expect(banner()).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cookie preferences' }));

    expect(banner()).toBeInTheDocument();
  });
});
