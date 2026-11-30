export const siteConfig = {
  name: 'UniMarket',

  description:
    'Marketplace universitario para comprar y vender productos, apuntes, guías de estudio y encontrar tutorías entre estudiantes de la Universidad de Cartagena.',

  slogan: 'Compra, vende y aprende en comunidad.',

  locale: 'es_CO',

  language: 'es-CO',

  currency: 'COP',

  copyrightYear: 2026,

  university: {
    id: 'udec',
    name: 'Universidad de Cartagena',
    shortName: 'UdeC',
  },

  campus: {
    id: 'udec-piedra-de-bolivar',
    name: 'Piedra de Bolívar',
    universityId: 'udec',
  },

  location: {
    city: 'Cartagena de Indias',
    department: 'Bolívar',
    country: 'Colombia',
    countryCode: 'CO',
  },

  externalLinks: {
    consumerProtection: {
      label: 'Superintendencia de Industria y Comercio (SIC)',
      href: 'https://www.sic.gov.co/',
    },
    social: [
      {
        label: 'Facebook',
        href: 'https://www.facebook.com/profile.php?id=61597147164161',
      },
      {
        label: 'Instagram',
        href: 'https://www.instagram.com/unimarketctg/',
      },
      {
        label: 'TikTok',
        href: 'https://www.tiktok.com/@unimarketctg?lang=es',
      },
      {
        label: 'Threads',
        href: 'https://www.threads.com/@unimarketctg',
      },
    ],
  },

  navigation: [
    {
      label: 'Inicio',
      href: '/',
    },
    {
      label: 'Productos',
      href: '/productos',
    },
    {
      label: 'Categorías',
      href: '/categorias',
    },
    {
      label: 'Tutorías',
      href: '/tutorias',
    },
  ],
} as const;
