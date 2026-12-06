import type { Dictionary } from '../dictionary';

// Neutral Latin American Spanish with tú, no regionalisms, like the landing (D9)
export const es: Dictionary = {
  meta: { title: 'Chócala', description: 'Gestiona tu suscripción' },
  header: { colorMode: 'Cambiar el modo de color', signOut: 'Cerrar sesión' },
  stepper: {
    label: 'Progreso del registro',
    caption: (current, total) => `Paso ${current} de ${total}`,
    steps: { person: 'Tus datos', organization: 'Tu organización' },
  },
  person: {
    title: 'Tus datos',
    description: 'Cuéntanos quién eres. Después vas a configurar tu organización.',
    form: {
      firstName: 'Nombre',
      lastName: 'Apellido',
      email: 'Correo electrónico',
      emailHelper: 'El de tu cuenta. Puedes cambiarlo.',
      nationality: 'Nacionalidad',
      nationalityPlaceholder: 'Elige un país',
      submit: 'Continuar',
      submitting: 'Configurando tu cuenta…',
      failures: {
        rejected: 'No pudimos guardar tus datos. Revísalos e inténtalo de nuevo.',
        failed: 'Algo salió mal. Inténtalo de nuevo en un momento.',
      },
      validation: {
        firstNameRequired: 'Ingresa tu nombre',
        nameTooLong: 'Usa como máximo 100 caracteres',
        emailInvalid: 'Ingresa un correo válido',
        nationalityRequired: 'Elige tu nacionalidad',
      },
    },
  },
  organization: {
    title: 'Tu organización',
    description:
      'Agrega la empresa para la que trabaja tu equipo. Tus compañeros se unirán a ella.',
    form: {
      company: 'Empresa',
      name: 'Nombre de la organización',
      industry: 'Industria',
      industryPlaceholder: 'Elige una industria',
      industries: {
        technology: 'Tecnología y software',
        'professional-services': 'Servicios profesionales',
        finance: 'Finanzas y seguros',
        healthcare: 'Salud',
        retail: 'Comercio y e-commerce',
        manufacturing: 'Manufactura',
        education: 'Educación',
        hospitality: 'Hotelería y turismo',
        'public-sector': 'Sector público y sin fines de lucro',
        other: 'Otra',
      },
      currency: 'Moneda',
      currencyHelper: 'Sugerida según el país de la dirección.',
      registrationNumber: 'Número de registro',
      registrationNumberHelper: 'Tal como aparece en el registro de empresas.',
      vatNumber: 'Número de identificación fiscal',
      vatNumberHelper: 'Incluye el prefijo del país.',
      address: 'Dirección',
      street: 'Calle y número',
      city: 'Ciudad',
      region: 'Estado / Provincia',
      postalCode: 'Código postal',
      country: 'País',
      submit: 'Crear organización',
      footer: 'Puedes cambiar estos datos más adelante en Configuración.',
    },
  },
};
