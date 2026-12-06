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
  footer: {
    privacy: 'Privacy policy',
    cookiePreferences: 'Cookie preferences',
  },
  consent: {
    label: 'Cookie preferences',
    message:
      'We use Microsoft Clarity to understand how this site is used. With your permission it uses cookies; without it, it measures without cookies.',
    accept: 'Accept',
    reject: 'Reject',
    privacy: 'Privacy policy',
  },
  privacy: {
    title: 'Privacy policy',
    description:
      'Who runs chocala.cloud, what Microsoft Clarity collects and how to change your cookie choice.',
    updated: 'Last updated',
    controller: {
      heading: 'Who is responsible',
      body: (name) =>
        `This site is run by ${name} as a private individual: there is no company behind it. This policy covers the chocala.cloud site.`,
      contact: 'For any question about your data, write to',
    },
    sections: [
      {
        heading: 'What we collect',
        paragraphs: [
          'The site has no forms: we do not ask you for any data.',
          'To learn how the site is used and improve it, we use Microsoft Clarity. Clarity records how you interact with the pages (clicks, scrolling, mouse movements and pages viewed), your device and browser type, and an approximate location from your IP address. From that it builds heatmaps and session recordings.',
          'If you do not accept, Clarity uses no cookies: it records each page view with a different identifier and never joins your visits into a session. If you accept, it uses cookies to recognise your browser and join the pages you view.',
        ],
      },
      {
        heading: 'Why',
        paragraphs: [
          'Measuring with cookies relies on your consent, which you can withdraw at any time. Withdrawing it does not affect what was collected before.',
          'Measuring without cookies, which cannot follow you from one page to the next, relies on our legitimate interest in knowing how the site is used.',
        ],
      },
      {
        heading: 'Microsoft Clarity',
        paragraphs: [
          'Clarity is a Microsoft service. According to Microsoft, Clarity acts as the controller of the data it collects and stores it in its Azure cloud. For users in the European Union, Microsoft Ireland Operations Limited may transfer it to Microsoft Corporation, in the United States, under standard contractual clauses.',
          'The data is available to us for up to 30 days from the recording, and heatmaps for up to 9 months.',
        ],
      },
    ],
    microsoftPrivacy: 'Microsoft Privacy Statement',
    cookies: {
      heading: 'Cookies',
      intro: 'Only if you accept, Clarity stores these cookies:',
      firstParty: 'from this site',
      thirdParty: 'from Microsoft',
      purposes: {
        _clck: "Keeps Clarity's user identifier and its preferences for this site.",
        _clsk: 'Joins the pages you view into one session.',
        CLID: 'Records the first time Clarity saw this user on any site that uses Clarity.',
        ANONCHK:
          'Says whether the MUID identifier is passed to ANID, an advertising cookie. Clarity does not use ANID, so it is always 0.',
        MR: 'Says whether the MUID identifier should be refreshed.',
        MUID: 'Identifies browsers that visit Microsoft sites, for advertising, analytics and other operational purposes.',
        SM: 'Keeps the MUID identifier in step across Microsoft domains.',
      },
      storage:
        'Your choice is also kept in your browser (localStorage, key avl-consent) for 9 months, so we do not ask on every visit. It is not a cookie and is never sent to a server.',
    },
    choice: {
      heading: 'How to change your choice',
      paragraphs: [
        'You can accept or reject in the notice on your first visit, and change your mind at any time with "Cookie preferences", at the foot of every page. If you reject, Clarity deletes its cookies for this site and stops using them.',
      ],
    },
    rights: {
      heading: 'Your rights',
      paragraphs: [
        'You can ask to access, correct or erase your data, object to its use or ask for it to be restricted, by writing to the contact address. For the data Clarity handles as controller, you can also contact Microsoft.',
        'If you believe your rights are not respected, you can complain to the data protection authority of your country.',
      ],
    },
  },
};
