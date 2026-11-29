import {
  getCategoryBySlug,
} from '../services/marketplace.service';

import { ACADEMIC_RESOURCE_LABELS, PRODUCT_CONDITION_LABELS } from '../constants/product.constants';

import type {
  AcademicResourceType,
  ProductCondition,
  ProductFilters,
  ProductType,
} from '../types/marketplace';

export type CatalogSearchParams = Record<string, string | string[] | undefined>;

function getSingleParam(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parsePrice(value: string): number | undefined {
  if (!value || !/^\d{1,12}$/.test(value)) {
    return undefined;
  }

  const price = Number(value);

  return Number.isSafeInteger(price) && price >= 0 && price <= 100000000 ? price : undefined;
}

function parseProductType(value: string): ProductType | undefined {
  return value === 'physical' || value === 'digital' ? value : undefined;
}

function parseResourceType(value: string): AcademicResourceType | undefined {
  return Object.hasOwn(ACADEMIC_RESOURCE_LABELS, value)
    ? (value as AcademicResourceType)
    : undefined;
}

function parseCondition(value: string): ProductCondition | undefined {
  return Object.hasOwn(PRODUCT_CONDITION_LABELS, value) ? (value as ProductCondition) : undefined;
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

export async function parseCatalogParams(params: CatalogSearchParams): Promise<CatalogParamsResult> {
  const errors: string[] = [];

  const query = getSingleParam(params.q).slice(0, 120);

  const rawCategory = getSingleParam(params.categoria);

  const category = rawCategory && (await getCategoryBySlug(rawCategory)) ? rawCategory : undefined;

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

  const program = getSingleParam(params.programa).slice(0,120) || undefined;
  const subject = getSingleParam(params.asignatura).slice(0,150) || undefined;
  const faculty = getSingleParam(params.facultad).slice(0,120) || undefined;
  const rawSemester = getSingleParam(params.semestre);
  const semester = /^(?:[1-9]|1[0-2])$/.test(rawSemester) ? Number(rawSemester) : undefined;
  if(rawSemester && semester===undefined)errors.push('El semestre no es válido.');

  const resourceType = parseResourceType(getSingleParam(params.recurso));

  const condition = parseCondition(getSingleParam(params.condicion));

  if (type === 'physical' && resourceType) {
    errors.push('El tipo de recurso académico solo aplica a productos digitales.');
  }

  if (type === 'digital' && condition) {
    errors.push('La condición física no aplica a productos digitales.');
  }

  if (resourceType && condition) {
    errors.push('Selecciona un tipo de recurso digital o una condición física, no ambos.');
  }

  const sortBy = parseSort(getSingleParam(params.orden));

  return {
    filters: {
      query,
      category,
      type,
      minPrice,
      maxPrice,
      faculty,
      semester,
      program,
      subject,
      resourceType,
      condition,
      sortBy,
    },
    errors,
  };
}
