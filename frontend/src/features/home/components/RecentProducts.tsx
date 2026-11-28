import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { Container } from '@/components/ui/Container';

import { ProductGrid } from '@/features/marketplace/components/ProductGrid';
import { getRecentProducts } from '@/features/marketplace/services/marketplace.service';

export function RecentProducts() {
  const products = getRecentProducts(8);

  return (
    <section aria-labelledby="recent-products-heading" className="py-8 sm:py-12">
      <Container>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2
              id="recent-products-heading"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Publicaciones recientes
            </h2>

            <p className="mt-2 text-sm text-muted">
              Descubre los últimos productos y recursos académicos disponibles.
            </p>
          </div>

          <Link
            href="/productos"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-info-foreground hover:underline"
          >
            Ver todos los productos
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ProductGrid
          products={products}
          emptyTitle="Todavía no hay publicaciones"
          emptyDescription="Pronto encontrarás productos y recursos académicos publicados por otros estudiantes."
        />
      </Container>
    </section>
  );
}
