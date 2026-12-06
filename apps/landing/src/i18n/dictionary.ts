import type { ClarityCookie } from '@/lib/privacy';

export interface PrivacySection {
  heading: string;
  paragraphs: readonly string[];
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
  };
  sampleKudos: readonly SampleKudo[];
  footer: {
    privacy: string;
    cookiePreferences: string;
  };
  // The banner is a client component: these reach it as props, never through the dictionary
  consent: {
    label: string;
    message: string;
    accept: string;
    reject: string;
    privacy: string;
  };
  privacy: {
    title: string;
    description: string;
    updated: string;
    controller: {
      heading: string;
      body: (name: string) => string;
      contact: string;
    };
    sections: readonly PrivacySection[];
    microsoftPrivacy: string;
    cookies: {
      heading: string;
      intro: string;
      firstParty: string;
      thirdParty: string;
      purposes: Record<ClarityCookie, string>;
      storage: string;
    };
    choice: PrivacySection;
    rights: PrivacySection;
  };
}
