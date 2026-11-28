import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { getCategoryById } from '../services/marketplace.service';
import type { Product } from '../types/marketplace';

import { ProductGallery } from './ProductGallery';
import { ProductPurchasePanel } from './ProductPurchasePanel';
import { ProductSpecifications } from './ProductSpecifications';
import { RelatedProducts } from './RelatedProducts';

interface ProductDetailsProps {
  readonly product: Product;
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const category = getCategoryById(product.categoryId);

  return (
    <>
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

          <li>
            <Link href="/productos" className="text-muted hover:text-foreground hover:underline">
              Productos
            </Link>
          </li>

          {category && (
            <>
              <li aria-hidden="true">
                <ChevronRight className="size-4 text-muted" />
              </li>

              <li>
                <Link
                  href={`/productos?categoria=${category.slug}`}
                  className="text-muted hover:text-foreground hover:underline"
                >
                  {category.name}
                </Link>
              </li>
            </>
          )}

          <li aria-hidden="true">
            <ChevronRight className="size-4 text-muted" />
          </li>

          <li aria-current="page" className="min-w-0 wrap-anywhere font-medium text-foreground">
            {product.title}
          </li>
        </ol>
      </nav>

      {/* Main product information */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
        <ProductGallery
          key={product.id}
          images={product.images}
          title={product.title}
          type={product.type}
          fileFormat={product.type === 'digital' ? product.fileFormat : undefined}
        />

        <ProductPurchasePanel product={product} category={category} />
      </div>

      {/* Additional information */}
      <div className="mt-10 space-y-6">
        <section
          aria-labelledby="product-description-heading"
          className="rounded-xl border border-border bg-surface p-5 sm:p-8"
        >
          <h2 id="product-description-heading" className="mb-5 text-xl font-bold sm:text-2xl">
            Descripción del producto
          </h2>

          <p className="leading-relaxed whitespace-pre-line wrap-anywhere text-muted">
            {product.description}
          </p>
        </section>

        <ProductSpecifications product={product} />
      </div>

      <RelatedProducts product={product} />
    </>
  );
}
