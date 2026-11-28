import type { Category } from '../types/marketplace';

export const categories = [
  {
    id: 'study-resources',
    name: 'Apuntes y guías',
    slug: 'apuntes-y-guias',
    description: 'Apuntes, guías de estudio, ejercicios resueltos y recursos académicos.',
    icon: 'notebook-pen',
  },
  {
    id: 'books',
    name: 'Libros',
    slug: 'libros',
    description: 'Libros universitarios, textos académicos y material bibliográfico.',
    icon: 'book-open',
  },
  {
    id: 'technology',
    name: 'Tecnología',
    slug: 'tecnologia',
    description: 'Computadores, accesorios y dispositivos tecnológicos.',
    icon: 'laptop',
  },
  {
    id: 'calculators',
    name: 'Calculadoras',
    slug: 'calculadoras',
    description: 'Calculadoras científicas, gráficas y financieras.',
    icon: 'calculator',
  },
  {
    id: 'supplies',
    name: 'Materiales',
    slug: 'materiales',
    description: 'Instrumentos, útiles y materiales para actividades académicas.',
    icon: 'pencil-ruler',
  },
  {
    id: 'electronics',
    name: 'Electrónica',
    slug: 'electronica',
    description: 'Componentes electrónicos, sensores y kits de desarrollo.',
    icon: 'cpu',
  },
  {
    id: 'others',
    name: 'Otros',
    slug: 'otros',
    description: 'Otros productos de interés para la comunidad universitaria.',
    icon: 'layout-grid',
  },
] as const satisfies readonly Category[];
