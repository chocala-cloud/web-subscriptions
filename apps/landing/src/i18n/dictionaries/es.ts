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
    privacyNotice: { lead: 'Tratamos tus datos como explica la', link: 'política de privacidad' },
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
  privacy: {
    title: 'Política de privacidad',
    description:
      'Quién gestiona Chócala, qué datos tratan el sitio y la app, con quién se comparten, cuánto tiempo se guardan y cómo cambiar tu elección de cookies.',
    updated: 'Última actualización',
    controller: {
      heading: 'Quién es el responsable',
      body: (name) =>
        `Chócala lo gestiona ${name} como persona física: no hay una empresa detrás. Esta política cubre el sitio chocala.cloud y la app app.chocala.cloud.`,
      contact: 'Para cualquier pregunta sobre tus datos, escribe a',
    },
    sections: [
      {
        heading: 'Qué datos tratamos en el sitio',
        paragraphs: [
          'El sitio no tiene formularios: no te pedimos ningún dato.',
          'Para saber cómo se usan el sitio y la app y mejorarlos usamos Microsoft Clarity. Clarity registra cómo interactúas con las páginas (clics, desplazamiento, movimientos del ratón y páginas vistas), el tipo de dispositivo y de navegador, y una ubicación aproximada a partir de tu dirección IP. Con eso genera mapas de calor y grabaciones de las sesiones.',
          'Si no aceptas, Clarity no usa cookies: registra cada página vista con un identificador distinto, sin unir tus visitas en una sesión. Si aceptas, usa cookies para reconocer tu navegador y unir las páginas que ves, también al pasar del sitio a la app.',
        ],
      },
      {
        heading: 'Qué datos tratamos en la app',
        paragraphs: ['Para usar la app necesitas una cuenta. Con ella tratamos:'],
        items: [
          'Tu cuenta: tu email. La contraseña y, si lo activas, el segundo factor de autenticación los guarda Amazon Cognito; nosotros no los vemos.',
          'Tus datos personales: nombre, apellido (opcional), email, teléfono móvil, nacionalidad e idioma, que nos das al empezar.',
          'Tu organización: su nombre, su dirección web, el tipo de grupo con los detalles que quieras agregar y su zona horaria.',
          'Tu sesión: identificadores internos y una copia cifrada del token que la renueva. No guarda tu email ni tu dirección IP.',
          'Registros técnicos: la app anota la dirección IP, la hora y el resultado de cada petición a su API.',
          'Los emails que te enviamos, desde no-reply@chocala.cloud: solo para confirmar tu cuenta y para recuperarla si lo pides.',
          'Clarity, como en el sitio, pero con todo el texto de la app enmascarado en tu navegador: Clarity no ve lo que escribes ni lo que te mostramos.',
        ],
      },
      {
        heading: 'Para qué y con qué base',
        paragraphs: [
          'Usamos tu cuenta, tus datos personales, tu organización y tu sesión para darte el servicio que pides al registrarte. La base es la ejecución de ese contrato (artículo 6.1.b del RGPD).',
          'Los registros técnicos sirven para mantener la app segura y funcionando. La base es nuestro interés legítimo en ello (artículo 6.1.f).',
          'La medición con cookies se basa en tu consentimiento (artículo 6.1.a), que puedes retirar cuando quieras. Retirarlo no afecta a lo recogido antes.',
          'La medición sin cookies, que no permite seguirte de una página a otra, se basa en nuestro interés legítimo en saber cómo se usan el sitio y la app.',
        ],
      },
      {
        heading: 'Quién más trata tus datos',
        paragraphs: [
          'Amazon Web Services (AWS) aloja el sitio y la app y, como encargado del tratamiento, guarda sus datos en su región de Irlanda (eu-west-1). Los emails salen por Amazon SES, en la misma región.',
          'Clarity es un servicio de Microsoft. Según Microsoft, Clarity actúa como responsable de los datos que recoge y los guarda en su nube Azure. Para los usuarios de la Unión Europea, Microsoft Ireland Operations Limited puede transferirlos a Microsoft Corporation, en Estados Unidos, con cláusulas contractuales tipo.',
          'No vendemos tus datos ni los compartimos con nadie más.',
        ],
      },
    ],
    microsoftPrivacy: 'Declaración de privacidad de Microsoft',
    retention: {
      heading: 'Cuánto tiempo los guardamos',
      paragraphs: ['Solo mientras hacen falta:'],
      items: [
        'Tu cuenta y tus datos personales: mientras tengas cuenta. Cuando la borramos, las copias de seguridad que los contienen desaparecen en 35 días.',
        'Tu sesión: hasta 30 días, o menos si cierras sesión o pasas 7 días sin usar la app. Lo que guarda se borra en los días siguientes.',
        'Los registros técnicos: 30 días. Los de errores al enviar emails: 3 meses.',
        'Clarity: las grabaciones, 30 días; las que marcamos como favoritas y una muestra aleatoria, hasta 9 meses; los mapas de calor, hasta 9 meses.',
      ],
    },
    cookies: {
      heading: 'Cookies',
      intro: 'El sitio y la app usan dos tipos de cookies. Ninguna es de publicidad.',
      tables: {
        necessary: {
          heading: 'Necesarias',
          intro: 'Hacen funcionar el sitio y la app, así que no piden tu permiso.',
        },
        analytics: {
          heading: 'De medición',
          intro: 'Solo si aceptas, Clarity guarda estas cookies. Si rechazas, las borra.',
        },
      },
      columns: { name: 'Cookie', host: 'Dónde', purpose: 'Para qué', duration: 'Duración' },
      subdomains: (host) => `${host} y sus subdominios`,
      rows: {
        '__Host-avl-session': { purpose: 'Mantiene tu sesión abierta.', duration: 'Hasta 30 días' },
        '__Host-avl-login': {
          purpose: 'Protege el inicio de sesión mientras vas y vuelves de la página de acceso.',
          duration: '10 minutos',
        },
        '__Host-avl-locale': { purpose: 'Recuerda el idioma de la app.', duration: '1 año' },
        'avl-consent': {
          purpose: 'Guarda tu elección sobre las cookies de medición y su fecha.',
          duration: '9 meses',
        },
        cognito: {
          purpose: 'Página de acceso de Amazon Cognito: mantiene tu inicio de sesión.',
          duration: '1 hora',
        },
        'XSRF-TOKEN': {
          purpose: 'Página de acceso: protege sus formularios de peticiones falsas.',
          duration: 'Hasta cerrar el navegador',
        },
        'page-data': {
          purpose: 'Página de acceso: guarda el estado de la página.',
          duration: 'Hasta cerrar el navegador',
        },
        lang: {
          purpose: 'Página de acceso: recuerda su idioma.',
          duration: 'Hasta cerrar el navegador',
        },
        _clck: {
          purpose: 'Guarda el identificador de usuario de Clarity y sus preferencias.',
          duration: '1 año',
        },
        _clsk: { purpose: 'Une las páginas que ves en una misma sesión.', duration: '1 día' },
      },
    },
    choice: {
      heading: 'Cómo cambiar tu elección',
      paragraphs: [
        'Puedes aceptar o rechazar en el aviso de tu primera visita, y cambiar de opinión cuando quieras con «Preferencias de cookies», al pie del sitio y de la app. Tu elección vale para los dos.',
        'Si tu navegador envía la señal Global Privacy Control, la tomamos como un rechazo y no te preguntamos.',
      ],
    },
    rights: {
      heading: 'Tus derechos',
      paragraphs: [
        'Puedes pedir acceso a tus datos, su rectificación, su supresión o su portabilidad, oponerte a su tratamiento o pedir que se limite, escribiendo a la dirección de contacto. Te respondemos en un mes como máximo.',
        'Para borrar tu cuenta, escríbenos desde el email con el que te registraste: borramos tu cuenta, tus datos personales y tus sesiones.',
        'Para los datos que Clarity trata como responsable, también puedes dirigirte a Microsoft.',
        'Si crees que no se respetan tus derechos, puedes reclamar ante la autoridad de protección de datos de tu país.',
      ],
    },
    changes: {
      heading: 'Cambios en esta política',
      paragraphs: [
        'Si cambiamos esta política, actualizamos la fecha del principio. Si cambia lo que te pedimos aceptar, te volvemos a preguntar.',
      ],
    },
  },
};
