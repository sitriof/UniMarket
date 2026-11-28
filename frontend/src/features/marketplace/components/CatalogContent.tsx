import Link from 'next/link';

import {
  getAcademicPrograms,
  getAcademicSubjects,
  getCategories,
  getCategoryBySlug,
  getProducts,
} from '../services/marketplace.service';

import { parseCatalogParams } from '../utils/catalog-params';

import type { CatalogSearchParams } from '../utils/catalog-params';

import { CatalogFilters } from './CatalogFilters';
import { ProductGrid } from './ProductGrid';

interface CatalogContentProps {
  readonly searchParams: Promise<CatalogSearchParams>;
}

export async function CatalogContent({ searchParams }: CatalogContentProps) {
  const params = await searchParams;

  const { filters, errors } = parseCatalogParams(params);

  const categories = getCategories();

  const programs = getAcademicPrograms();

  const subjects = getAcademicSubjects();

  const products = errors.length === 0 ? getProducts(filters) : [];

  const selectedCategory = filters.category ? getCategoryBySlug(filters.category) : undefined;

  const hasFilters = Boolean(
    filters.query ||
    filters.category ||
    filters.type ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.program ||
    filters.subject ||
    filters.resourceType ||
    filters.condition ||
    filters.sortBy !== 'recent' ||
    errors.length > 0,
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <CatalogFilters
        key={JSON.stringify({ filters, errors })}
        categories={categories}
        programs={programs}
        subjects={subjects}
        filters={filters}
        errors={errors}
      />

      <section aria-labelledby="catalog-results-heading" className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="catalog-results-heading" className="text-xl font-bold">
              {selectedCategory?.name ?? 'Todos los productos'}
            </h2>

            {filters.query && (
              <p className="mt-1 wrap-anywhere text-sm text-muted">
                Resultados para: &ldquo;{filters.query}&rdquo;
              </p>
            )}

            {errors.length === 0 && (
              <p className="mt-2 text-sm text-muted">
                {products.length}{' '}
                {products.length === 1 ? 'producto encontrado' : 'productos encontrados'}
              </p>
            )}
          </div>

          {hasFilters && (
            <Link
              href="/productos"
              className="text-sm font-medium text-info-foreground hover:underline"
            >
              Ver todos los productos
            </Link>
          )}
        </div>

        {errors.length > 0 ? (
          <div className="rounded-xl border border-border bg-surface p-8 text-center">
            <h3 className="font-semibold">Revisa los filtros seleccionados</h3>

            <p className="mt-2 text-sm text-muted">
              Corrige los valores indicados para consultar los productos nuevamente.
            </p>
          </div>
        ) : (
          <ProductGrid products={products} variant="catalog" />
        )}
      </section>
    </div>
  );
}
