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
};
