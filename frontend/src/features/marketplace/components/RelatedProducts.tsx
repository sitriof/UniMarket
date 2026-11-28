import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { getCategoryById, getRelatedProducts } from '../services/marketplace.service';

import type { Product } from '../types/marketplace';

import { ProductGrid } from './ProductGrid';

interface RelatedProductsProps {
  readonly product: Product;
}

export function RelatedProducts({ product }: RelatedProductsProps) {
  const relatedProducts = getRelatedProducts(product, 4);

  const category = getCategoryById(product.categoryId);

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-products-heading" className="mt-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id="related-products-heading"
            className="text-2xl font-bold tracking-tight sm:text-3xl"
          >
            Productos relacionados
          </h2>

          <p className="mt-2 text-sm text-muted">
            También podrían interesarte estas publicaciones.
          </p>
        </div>

        <Link
          href={category ? `/productos?categoria=${category.slug}` : '/productos'}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-info-foreground hover:underline"
        >
          Ver más productos
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <ProductGrid products={relatedProducts} />
    </section>
  );
}
