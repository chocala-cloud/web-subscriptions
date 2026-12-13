import type { CookieKind, CookieName } from '@/lib/privacy';

export interface PrivacySection {
  heading: string;
  paragraphs: readonly string[];
  // A list after the paragraphs
  items?: readonly string[];
}

export interface SampleKudo {
  from: string;
  to: string;
  value: string;
  message: string;
}

export interface Dictionary {
  // Its own name, shown by the switcher on the other language's pages
  languageName: string;
  meta: {
    title: string;
    description: string;
    // Under the brand in the social preview image
    ogTagline: string;
    // Open Graph locale: es_LA for the Latin American focus (D9)
    ogLocale: string;
  };
  home: {
    badge: string;
    heading: string;
    headingAccent: string;
    lead: string;
    features: readonly string[];
    signUp: string;
    signIn: string;
    // Next to the buttons, before any data is collected: information, not a consent
    privacyNotice: { lead: string; link: string };
  };
  sampleKudos: readonly SampleKudo[];
  privacy: {
    // Equal to ANALYTICS_TEXTS' privacyPolicy, the name the banner and both footers use
    title: string;
    description: string;
    updated: string;
    controller: {
      heading: string;
      body: (name: string) => string;
      contact: string;
    };
    // What the site and the app collect, why, and who else handles it
    sections: readonly PrivacySection[];
    microsoftPrivacy: string;
    retention: PrivacySection;
    cookies: {
      heading: string;
      intro: string;
      tables: Record<CookieKind, { heading: string; intro: string }>;
      columns: { name: string; host: string; purpose: string; duration: string };
      subdomains: (host: string) => string;
      rows: Record<CookieName, { purpose: string; duration: string }>;
    };
    choice: PrivacySection;
    rights: PrivacySection;
    changes: PrivacySection;
  };
}
