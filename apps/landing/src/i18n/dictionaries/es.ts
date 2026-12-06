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
  footer: {
    privacy: 'Política de privacidad',
    cookiePreferences: 'Preferencias de cookies',
  },
  consent: {
    label: 'Preferencias de cookies',
    message:
      'Usamos Microsoft Clarity para entender cómo se usa este sitio. Con tu permiso usa cookies; sin él, mide sin cookies.',
    accept: 'Aceptar',
    reject: 'Rechazar',
    privacy: 'Política de privacidad',
  },
  privacy: {
    title: 'Política de privacidad',
    description:
      'Quién gestiona chocala.cloud, qué datos recoge con Microsoft Clarity y cómo cambiar tu elección de cookies.',
    updated: 'Última actualización',
    controller: {
      heading: 'Quién es el responsable',
      body: (name) =>
        `Este sitio lo gestiona ${name} como persona física: no hay una empresa detrás. Esta política cubre el sitio chocala.cloud.`,
      contact: 'Para cualquier pregunta sobre tus datos, escribe a',
    },
    sections: [
      {
        heading: 'Qué datos recogemos',
        paragraphs: [
          'El sitio no tiene formularios: no te pedimos ningún dato.',
          'Para saber cómo se usa el sitio y mejorarlo usamos Microsoft Clarity. Clarity registra cómo interactúas con las páginas (clics, desplazamiento, movimientos del ratón y páginas vistas), el tipo de dispositivo y de navegador, y una ubicación aproximada a partir de tu dirección IP. Con eso genera mapas de calor y grabaciones de las sesiones.',
          'Si no aceptas, Clarity no usa cookies: registra cada página vista con un identificador distinto, sin unir tus visitas en una sesión. Si aceptas, usa cookies para reconocer tu navegador y unir las páginas que ves.',
        ],
      },
      {
        heading: 'Por qué',
        paragraphs: [
          'La medición con cookies se basa en tu consentimiento, que puedes retirar cuando quieras. Retirarlo no afecta a lo recogido antes.',
          'La medición sin cookies, que no permite seguirte de una página a otra, se basa en nuestro interés legítimo en saber cómo se usa el sitio.',
        ],
      },
      {
        heading: 'Microsoft Clarity',
        paragraphs: [
          'Clarity es un servicio de Microsoft. Según Microsoft, Clarity actúa como responsable de los datos que recoge y los guarda en su nube Azure. Para los usuarios de la Unión Europea, Microsoft Ireland Operations Limited puede transferirlos a Microsoft Corporation, en Estados Unidos, con cláusulas contractuales tipo.',
          'Los datos están disponibles para nosotros hasta 30 días desde la grabación, y los mapas de calor hasta 9 meses.',
        ],
      },
    ],
    microsoftPrivacy: 'Declaración de privacidad de Microsoft',
    cookies: {
      heading: 'Cookies',
      intro: 'Solo si aceptas, Clarity guarda estas cookies:',
      firstParty: 'de este sitio',
      thirdParty: 'de Microsoft',
      purposes: {
        _clck: 'Guarda el identificador de usuario de Clarity y sus preferencias para este sitio.',
        _clsk: 'Une las páginas que ves en una misma sesión.',
        CLID: 'Indica la primera vez que Clarity vio a este usuario en cualquier sitio que usa Clarity.',
        ANONCHK:
          'Indica si el identificador MUID se pasa a ANID, una cookie de publicidad. Clarity no usa ANID, así que siempre vale 0.',
        MR: 'Indica si hay que renovar el identificador MUID.',
        MUID: 'Identifica los navegadores que visitan sitios de Microsoft, para publicidad, analítica y otros fines operativos.',
        SM: 'Sincroniza el identificador MUID entre los dominios de Microsoft.',
      },
      storage:
        'Además, tu elección se guarda en tu navegador (localStorage, clave avl-consent) durante 9 meses, para no volver a preguntarte en cada visita. No es una cookie y no se envía a ningún servidor.',
    },
    choice: {
      heading: 'Cómo cambiar tu elección',
      paragraphs: [
        'Puedes aceptar o rechazar en el aviso de tu primera visita, y cambiar de opinión cuando quieras con «Preferencias de cookies», al pie de cada página. Si rechazas, Clarity borra sus cookies de este sitio y deja de usarlas.',
      ],
    },
    rights: {
      heading: 'Tus derechos',
      paragraphs: [
        'Puedes pedir acceso a tus datos, su rectificación o su supresión, oponerte a su tratamiento o pedir que se limite, escribiendo a la dirección de contacto. Para los datos que Clarity trata como responsable, también puedes dirigirte a Microsoft.',
        'Si crees que no se respetan tus derechos, puedes reclamar ante la autoridad de protección de datos de tu país.',
      ],
    },
  },
};
