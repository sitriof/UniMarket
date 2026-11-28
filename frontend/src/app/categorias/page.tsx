import type { Metadata } from 'next';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { Container } from '@/components/ui/Container';

import { CategoryCard } from '@/features/marketplace/components/CategoryCard';
import { getCategories } from '@/features/marketplace/services/marketplace.service';

export const metadata: Metadata = {
  title: 'Categorías',

  description:
    'Explora las categorías de UniMarket y encuentra apuntes, guías, libros, tecnología y materiales universitarios.',
};

export default function CategoriesPage() {
  const categories = getCategories();

  return (
    <Container className="py-8 sm:py-12">
      <nav aria-label="Ruta de navegación" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm">
          <li>
            <Link href="/" className="text-muted hover:text-foreground hover:underline">
              Inicio
            </Link>
          </li>

          <li aria-hidden="true">
            <ChevronRight className="size-4 text-muted" />
          </li>

          <li aria-current="page" className="font-medium text-foreground">
            Categorías
          </li>
        </ol>
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Explora nuestras categorías
        </h1>

        <p className="mt-3 max-w-2xl text-muted">
          Encuentra fácilmente los productos y recursos académicos que necesitas para tu vida
          universitaria.
        </p>
      </header>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((category) => (
          <li key={category.id} className="flex min-w-0 flex-col gap-3">
            <div className="flex-1">
              <CategoryCard category={category} />
            </div>

            <p className="px-2 text-center text-sm text-muted">{category.description}</p>
          </li>
        ))}
      </ul>
    </Container>
  );
}
