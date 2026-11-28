import type { Metadata } from 'next';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';

import { Container } from '@/components/ui/Container';

import { CatalogContent } from '@/features/marketplace/components/CatalogContent';
import { CatalogSkeleton } from '@/features/marketplace/components/CatalogSkeleton';

import type { CatalogSearchParams } from '@/features/marketplace/utils/catalog-params';

export const metadata: Metadata = {
  title: 'Productos',

  description:
    'Encuentra libros, calculadoras, apuntes, guías de estudio y otros recursos académicos publicados en UniMarket.',
};

interface ProductsPageProps {
  readonly searchParams: Promise<CatalogSearchParams>;
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <Container className="py-8 sm:py-12">
      {/* Breadcrumb */}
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
            Productos
          </li>
        </ol>
      </nav>

      {/* Page heading */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Explora nuestro marketplace
        </h1>

        <p className="mt-3 max-w-2xl text-muted">
          Encuentra productos físicos, apuntes, guías de estudio y recursos académicos publicados
          por la comunidad universitaria.
        </p>
      </header>

      {/* Dynamic catalog */}
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
