export const informationPages = [
  {
    slug: 'nosotros',
    title: 'Sobre nosotros',
    description: 'Conoce el proyecto y nuestra comunidad.',
  },
  {
    slug: 'ayuda',
    title: 'Centro de ayuda',
    description: 'Aprende a comprar, vender y reservar.',
  },
  {
    slug: 'contacto',
    title: 'Contacto y soporte',
    description: 'Canales de atención, consultas y reclamaciones.',
  },
  {
    slug: 'terminos',
    title: 'Términos y condiciones',
    description: 'Condiciones de uso y participación en UniMarket.',
  },
  {
    slug: 'privacidad',
    title: 'Política de privacidad',
    description: 'Tratamiento de datos personales, consentimiento y derechos de los titulares.',
  },
  {
    slug: 'pagos-entregas',
    title: 'Pagos, entregas y cancelaciones',
    description: 'Condiciones de pago, entrega, reservas y cancelaciones.',
  },
  {
    slug: 'cambios-devoluciones',
    title: 'Cambios, devoluciones y garantías',
    description: 'Garantía legal, derecho de retracto, reversión del pago y reclamaciones.',
  },
  {
    slug: 'uso-aceptable',
    title: 'Normas de la comunidad',
    description: 'Publicaciones responsables, propiedad intelectual y convivencia.',
  },
] as const;

export const requiredLegalSlugs = ['terminos', 'privacidad'] as const;

export type LegalSlug = (typeof requiredLegalSlugs)[number];

export type LegalVersions = Record<
  LegalSlug,
  {
    version: string;
    fingerprint: string;
  }
>;
