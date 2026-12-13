import type { Dictionary } from '../dictionary';

export const en: Dictionary = {
  languageName: 'English',
  meta: {
    title: 'Chócala · Peer recognition for teams',
    description:
      'The easiest way to give and receive recognition at work, tied to your company values. Under construction.',
    ogTagline: 'Peer recognition for teams',
    ogLocale: 'en_US',
  },
  home: {
    badge: 'Under construction',
    heading: 'Recognize your team,',
    headingAccent: 'with a chócala.',
    lead: 'We are building the easiest way to give and receive recognition at work.',
    features: [
      'Give chócalas to your teammates, tied to your company values.',
      'Join someone else’s recognition with a single tap.',
      'See who recognizes and who gets recognized every month.',
    ],
    signUp: 'Sign up',
    signIn: 'Sign in',
    privacyNotice: { lead: 'We handle your data as explained in our', link: 'privacy policy' },
  },
  sampleKudos: [
    {
      from: 'Ana',
      to: 'Luis',
      value: 'Ownership',
      message: 'You shipped Friday’s release on your own.',
    },
    {
      from: 'Marta',
      to: 'Diego',
      value: 'Customer first',
      message: 'That call saved the account.',
    },
    { from: 'Leo', to: 'Sofía', value: 'Teamwork', message: 'Thanks for unblocking all of us.' },
  ],
  privacy: {
    title: 'Privacy policy',
    description:
      'Who runs Chócala, what data the site and the app handle, who else handles it, how long it is kept and how to change your cookie choice.',
    updated: 'Last updated',
    controller: {
      heading: 'Who is responsible',
      body: (name) =>
        `Chócala is run by ${name} as a private individual: there is no company behind it. This policy covers the chocala.cloud site and the app.chocala.cloud app.`,
      contact: 'For any question about your data, write to',
    },
    sections: [
      {
        heading: 'What we collect on the site',
        paragraphs: [
          'The site has no forms: we do not ask you for any data.',
          'To learn how the site and the app are used and improve them, we use Microsoft Clarity. Clarity records how you interact with the pages (clicks, scrolling, mouse movements and pages viewed), your device and browser type, and an approximate location from your IP address. From that it builds heatmaps and session recordings.',
          'If you do not accept, Clarity uses no cookies: it records each page view with a different identifier and never joins your visits into a session. If you accept, it uses cookies to recognise your browser and join the pages you view, also when you move from the site to the app.',
        ],
      },
      {
        heading: 'What we collect in the app',
        paragraphs: ['To use the app you need an account. With it we handle:'],
        items: [
          'Your account: your email. Your password and, if you turn it on, your second authentication factor are kept by Amazon Cognito; we never see them.',
          'Your personal details: first name, last name (optional), email, mobile phone, nationality and language, which you give us when you start.',
          'Your organization: its name, its web address, the kind of group with the details you choose to add, and its time zone.',
          'Your session: internal identifiers and an encrypted copy of the token that renews it. It keeps neither your email nor your IP address.',
          'Technical logs: the app records the IP address, the time and the result of each request to its API.',
          'The emails we send you, from no-reply@chocala.cloud: only to confirm your account and to recover it if you ask.',
          'Clarity, as on the site, but with all the text of the app masked in your browser: Clarity does not see what you type or what we show you.',
        ],
      },
      {
        heading: 'Why, and on what basis',
        paragraphs: [
          'We use your account, your personal details, your organization and your session to give you the service you ask for when you sign up. The basis is performing that contract (article 6.1.b of the GDPR).',
          'Technical logs keep the app secure and running. The basis is our legitimate interest in that (article 6.1.f).',
          'Measuring with cookies relies on your consent (article 6.1.a), which you can withdraw at any time. Withdrawing it does not affect what was collected before.',
          'Measuring without cookies, which cannot follow you from one page to the next, relies on our legitimate interest in knowing how the site and the app are used.',
        ],
      },
      {
        heading: 'Who else handles your data',
        paragraphs: [
          'Amazon Web Services (AWS) hosts the site and the app and, as processor, keeps their data in its Ireland region (eu-west-1). Emails go out through Amazon SES, in the same region.',
          'Clarity is a Microsoft service. According to Microsoft, Clarity acts as the controller of the data it collects and stores it in its Azure cloud. For users in the European Union, Microsoft Ireland Operations Limited may transfer it to Microsoft Corporation, in the United States, under standard contractual clauses.',
          'We do not sell your data or share it with anyone else.',
        ],
      },
    ],
    microsoftPrivacy: 'Microsoft Privacy Statement',
    retention: {
      heading: 'How long we keep it',
      paragraphs: ['Only as long as it is needed:'],
      items: [
        'Your account and your personal details: while you have an account. Once we delete it, the backups that hold them are gone within 35 days.',
        'Your session: up to 30 days, or less if you sign out or do not use the app for 7 days. What it holds is deleted in the following days.',
        'Technical logs: 30 days. Logs of errors when sending emails: 3 months.',
        'Clarity: recordings, 30 days; the ones we mark as favourites and a random sample, up to 9 months; heatmaps, up to 9 months.',
      ],
    },
    cookies: {
      heading: 'Cookies',
      intro: 'The site and the app use two kinds of cookies. None of them is for advertising.',
      tables: {
        necessary: {
          heading: 'Necessary',
          intro: 'They make the site and the app work, so they do not ask for your permission.',
        },
        analytics: {
          heading: 'Measurement',
          intro:
            'Only if you accept, Clarity stores these cookies. If you reject, it deletes them.',
        },
      },
      columns: { name: 'Cookie', host: 'Where', purpose: 'What for', duration: 'Duration' },
      subdomains: (host) => `${host} and its subdomains`,
      rows: {
        '__Host-avl-session': { purpose: 'Keeps you signed in.', duration: 'Up to 30 days' },
        '__Host-avl-login': {
          purpose: 'Protects the sign-in while you go to the sign-in page and back.',
          duration: '10 minutes',
        },
        '__Host-avl-locale': { purpose: 'Remembers the language of the app.', duration: '1 year' },
        'avl-consent': {
          purpose: 'Keeps your choice about measurement cookies and its date.',
          duration: '9 months',
        },
        cognito: {
          purpose: 'Amazon Cognito sign-in page: keeps your sign-in going.',
          duration: '1 hour',
        },
        'XSRF-TOKEN': {
          purpose: 'Sign-in page: protects its forms from forged requests.',
          duration: 'Until you close the browser',
        },
        'page-data': {
          purpose: 'Sign-in page: keeps the state of the page.',
          duration: 'Until you close the browser',
        },
        lang: {
          purpose: 'Sign-in page: remembers its language.',
          duration: 'Until you close the browser',
        },
        _clck: {
          purpose: "Keeps Clarity's user identifier and its preferences.",
          duration: '1 year',
        },
        _clsk: { purpose: 'Joins the pages you view into one session.', duration: '1 day' },
      },
    },
    choice: {
      heading: 'How to change your choice',
      paragraphs: [
        'You can accept or reject in the notice on your first visit, and change your mind at any time with "Cookie preferences", at the foot of the site and of the app. Your choice covers both.',
        'If your browser sends the Global Privacy Control signal, we take it as a rejection and do not ask.',
      ],
    },
    rights: {
      heading: 'Your rights',
      paragraphs: [
        'You can ask to access, correct, erase or port your data, object to its use or ask for it to be restricted, by writing to the contact address. We answer within one month.',
        'To delete your account, write to us from the email you signed up with: we delete your account, your personal details and your sessions.',
        'For the data Clarity handles as controller, you can also contact Microsoft.',
        'If you believe your rights are not respected, you can complain to the data protection authority of your country.',
      ],
    },
    changes: {
      heading: 'Changes to this policy',
      paragraphs: [
        'If we change this policy, we update the date at the top. If what we ask you to accept changes, we ask you again.',
      ],
    },
  },
};
