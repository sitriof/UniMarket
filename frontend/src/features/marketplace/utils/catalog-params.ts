import { getCategoryBySlug } from '../services/marketplace.service';
import type { ProductFilters, ProductType } from '../types/marketplace';

export type CatalogSearchParams = Record<string, string | string[] | undefined>;

function getSingleParam(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parsePrice(value: string): number | undefined {
  if (!value || !/^\d{1,12}$/.test(value)) {
    return undefined;
  }

  const price = Number(value);

  return Number.isSafeInteger(price) && price >= 0 ? price : undefined;
}

function parseProductType(value: string): ProductType | undefined {
  if (value === 'physical' || value === 'digital') {
    return value;
  }

  return undefined;
}

function parseSort(value: string): NonNullable<ProductFilters['sortBy']> {
  switch (value) {
    case 'price-asc':
    case 'price-desc':
    case 'recent':
      return value;

    default:
      return 'recent';
  }
}

export interface CatalogParamsResult {
  readonly filters: ProductFilters;
  readonly errors: readonly string[];
}

export function parseCatalogParams(params: CatalogSearchParams): CatalogParamsResult {
  const errors: string[] = [];

  const query = getSingleParam(params.q).slice(0, 120);

  const categoryValue = getSingleParam(params.categoria);

  const category = categoryValue && getCategoryBySlug(categoryValue) ? categoryValue : undefined;

  const type = parseProductType(getSingleParam(params.tipo));

  const rawMinPrice = getSingleParam(params.precioMin);
  const rawMaxPrice = getSingleParam(params.precioMax);

  const minPrice = parsePrice(rawMinPrice);
  const maxPrice = parsePrice(rawMaxPrice);

  if (rawMinPrice && minPrice === undefined) {
    errors.push('El precio mínimo no es válido.');
  }

  if (rawMaxPrice && maxPrice === undefined) {
    errors.push('El precio máximo no es válido.');
  }

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    errors.push('El precio mínimo no puede superar el precio máximo.');
  }

  const sortBy = parseSort(getSingleParam(params.orden));

  return {
    filters: {
      query,
      category,
      type,
      minPrice,
      maxPrice,
      sortBy,
    },
    errors,
  };
}
