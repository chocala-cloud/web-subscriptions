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
}
