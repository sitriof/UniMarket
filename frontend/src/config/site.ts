export const siteConfig = {
  name: 'UniMarket',

  description:
    'Marketplace universitario para comprar, vender e intercambiar materiales académicos y encontrar tutorías entre estudiantes.',

  slogan: 'Compra, vende y aprende en comunidad.',

  locale: 'es_CO',

  language: 'es-CO',

  currency: 'COP',

  copyrightYear: 2026,

  location: {
    city: 'Cartagena de Indias',
    department: 'Bolívar',
    country: 'Colombia',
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
