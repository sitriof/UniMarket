import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/Button';

import type { Category, ProductFilters } from '../types/marketplace';

import { ACADEMIC_RESOURCE_LABELS, PRODUCT_CONDITION_LABELS } from '../constants/product.constants';

interface CatalogFiltersProps {
  readonly categories: readonly Category[];
  readonly programs: readonly string[];
  readonly subjects: readonly string[];
  readonly filters: ProductFilters;
  readonly errors: readonly string[];
}

const fieldClassName =
  'min-h-11 w-full rounded-lg border border-input-border bg-surface px-3 py-2 text-sm text-foreground';

const productTypes = [
  { label: 'Todos los productos', value: '' },
  { label: 'Productos físicos', value: 'physical' },
  { label: 'Productos digitales', value: 'digital' },
] as const;

export function CatalogFilters({
  categories,
  programs,
  subjects,
  filters,
  errors,
}: CatalogFiltersProps) {
  return (
    <aside
      aria-labelledby="catalog-filters-heading"
      className="h-fit rounded-xl border border-border bg-surface p-5"
    >
      <div className="mb-6 flex items-center gap-2">
        <SlidersHorizontal className="size-5 text-secondary" aria-hidden="true" />

        <h2 id="catalog-filters-heading" className="text-lg font-semibold">
          Filtros
        </h2>
      </div>

      <form action="/productos" method="get" className="space-y-6">
        {/* Search */}
        <div>
          <label htmlFor="catalog-query" className="mb-2 block text-sm font-semibold">
            Buscar productos
          </label>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />

            <input
              id="catalog-query"
              name="q"
              type="search"
              defaultValue={filters.query ?? ''}
              placeholder="Ej. Cálculo"
              maxLength={120}
              className={`${fieldClassName} pl-10`}
            />
          </div>
        </div>

        {/* Category */}
        <div className="border-t border-border pt-5">
          <label htmlFor="catalog-category" className="mb-2 block text-sm font-semibold">
            Categoría
          </label>

          <select
            id="catalog-category"
            name="categoria"
            defaultValue={filters.category ?? ''}
            className={fieldClassName}
          >
            <option value="">Todas las categorías</option>

            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Product type */}
        <fieldset className="border-t border-border pt-5">
          <legend className="pr-2 text-sm font-semibold">Tipo de producto</legend>

          <div className="space-y-1">
            {productTypes.map((type) => (
              <label
                key={type.value}
                className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"
              >
                <input
                  type="radio"
                  name="tipo"
                  value={type.value}
                  defaultChecked={(filters.type ?? '') === type.value}
                  className="size-4 shrink-0 accent-secondary"
                />

                {type.label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Academic filters */}
        <fieldset className="space-y-4 border-t border-border pt-5">
          <legend className="pr-2 text-sm font-semibold">Información académica</legend>

          <div>
            <label htmlFor="catalog-program" className="mb-2 block text-sm font-medium">
              Programa académico
            </label>

            <select
              id="catalog-program"
              name="programa"
              defaultValue={filters.program ?? ''}
              className={fieldClassName}
            >
              <option value="">Todos los programas</option>

              {programs.map((program) => (
                <option key={program} value={program}>
                  {program}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="catalog-subject" className="mb-2 block text-sm font-medium">
              Asignatura
            </label>

            <select
              id="catalog-subject"
              name="asignatura"
              defaultValue={filters.subject ?? ''}
              className={fieldClassName}
            >
              <option value="">Todas las asignaturas</option>

              {subjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="catalog-resource" className="mb-2 block text-sm font-medium">
              Tipo de recurso digital
            </label>

            <select
              id="catalog-resource"
              name="recurso"
              defaultValue={filters.resourceType ?? ''}
              className={fieldClassName}
            >
              <option value="">Todos los recursos</option>

              {Object.entries(ACADEMIC_RESOURCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <p className="mt-2 text-xs text-muted">Aplica únicamente a productos digitales.</p>
          </div>
        </fieldset>

        {/* Physical product condition */}
        <div className="border-t border-border pt-5">
          <label htmlFor="catalog-condition" className="mb-2 block text-sm font-semibold">
            Condición del producto
          </label>

          <select
            id="catalog-condition"
            name="condicion"
            defaultValue={filters.condition ?? ''}
            className={fieldClassName}
          >
            <option value="">Todas las condiciones</option>

            {Object.entries(PRODUCT_CONDITION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          <p className="mt-2 text-xs text-muted">Aplica únicamente a productos físicos.</p>
        </div>

        {/* Price range */}
        <fieldset className="border-t border-border pt-5">
          <legend className="pr-2 text-sm font-semibold">Rango de precios (COP)</legend>

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="catalog-min-price" className="mb-2 block text-xs text-muted">
                Mínimo
              </label>

              <input
                id="catalog-min-price"
                name="precioMin"
                type="number"
                inputMode="numeric"
                min={0}
                max={999999999999}
                step={1}
                defaultValue={filters.minPrice}
                placeholder="0"
                className={fieldClassName}
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="catalog-max-price" className="mb-2 block text-xs text-muted">
                Máximo
              </label>

              <input
                id="catalog-max-price"
                name="precioMax"
                type="number"
                inputMode="numeric"
                min={0}
                max={999999999999}
                step={1}
                defaultValue={filters.maxPrice}
                placeholder="Sin límite"
                className={fieldClassName}
              />
            </div>
          </div>
        </fieldset>

        {/* Sorting */}
        <div className="border-t border-border pt-5">
          <label htmlFor="catalog-sort" className="mb-2 block text-sm font-semibold">
            Ordenar por
          </label>

          <select
            id="catalog-sort"
            name="orden"
            defaultValue={filters.sortBy ?? 'recent'}
            className={fieldClassName}
          >
            <option value="recent">Más recientes</option>

            <option value="price-asc">Menor precio</option>

            <option value="price-desc">Mayor precio</option>
          </select>
        </div>

        {/* Validation messages */}
        {errors.length > 0 && (
          <div
            role="alert"
            className="rounded-lg bg-error-background p-3 text-sm text-error-foreground"
          >
            <ul className="list-disc space-y-1 pl-4">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Button type="submit" className="w-full">
            Aplicar filtros
          </Button>

          <Link
            href="/productos"
            className="flex min-h-11 items-center justify-center gap-2 text-sm font-medium text-info-foreground hover:underline"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Limpiar filtros
          </Link>
        </div>
      </form>
    </aside>
  );
}
