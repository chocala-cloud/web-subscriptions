import type { Dictionary } from '../dictionary';

// Neutral Latin American Spanish with tú, no regionalisms (D9)
export const es: Dictionary = {
  languageName: 'Español',
  meta: {
    title: 'Chócala · Reconocimiento entre pares para equipos',
    description:
      'La forma más fácil de dar y recibir reconocimiento en el trabajo, ligado a los valores de tu empresa. En construcción.',
    ogTagline: 'Reconocimiento entre pares para equipos',
    ogLocale: 'es_LA',
  },
  home: {
    badge: 'En construcción',
    heading: 'Reconoce a tu equipo,',
    headingAccent: 'con una chócala.',
    lead: 'Estamos construyendo la forma más fácil de dar y recibir reconocimiento en el trabajo.',
    features: [
      'Dales chócalas a tus compañeros, ligadas a los valores de tu empresa.',
      'Súmate al reconocimiento de otra persona con un solo toque.',
      'Mira quién reconoce y quién es reconocido cada mes.',
    ],
    signUp: 'Crear cuenta',
    signIn: 'Iniciar sesión',
  },
  sampleKudos: [
    {
      from: 'Ana',
      to: 'Luis',
      value: 'Compromiso',
      message: 'Sacaste tú solo la entrega del viernes.',
    },
    {
      from: 'Marta',
      to: 'Diego',
      value: 'El cliente primero',
      message: 'Esa llamada salvó la cuenta.',
    },
    {
      from: 'Leo',
      to: 'Sofía',
      value: 'Trabajo en equipo',
      message: 'Gracias por desbloquearnos a todos.',
    },
  ],
};
