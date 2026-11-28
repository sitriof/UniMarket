import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { Container } from '@/components/ui/Container';

import { CategoryCard } from '@/features/marketplace/components/CategoryCard';
import { getCategories } from '@/features/marketplace/services/marketplace.service';

export function CategorySection() {
  const categories = getCategories();

  return (
    <section aria-labelledby="categories-heading" className="py-8 sm:py-12">
      <Container>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="categories-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
              Explora por categoría
            </h2>

            <p className="mt-2 text-sm text-muted">
              Encuentra los recursos que necesitas para tu vida universitaria.
            </p>
          </div>

          <Link
            href="/categorias"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-info-foreground hover:underline"
          >
            Ver todas las categorías
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {categories.map((category) => (
            <li key={category.id} className="min-w-0">
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
