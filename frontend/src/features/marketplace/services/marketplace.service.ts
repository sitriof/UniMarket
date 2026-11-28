import {
  ACADEMIC_RESOURCE_LABELS,
  PRODUCT_CONDITION_LABELS,
  PRODUCT_TYPE_LABELS,
} from '../constants/product.constants';

import { categories } from '../data/categories';
import { products } from '../data/products';

import type { Category, Product, ProductFilters } from '../types/marketplace';

function normalizeText(value: string): string {
  return value
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-CO');
}

function uniqueSorted(values: string[]): string[] {
  const unique = new Map<string, string>();

  for (const value of values) {
    if (value.trim()) {
      unique.set(normalizeText(value), value.trim());
    }
  }

  return [...unique.values()].sort((first, second) => first.localeCompare(second, 'es-CO'));
}

export function getCategories(): readonly Category[] {
  return categories;
}

export function getCategoryById(id: string): Category | undefined {
  return categories.find((category) => category.id === id);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getAcademicPrograms(): string[] {
  const catalog: readonly Product[] = products;

  return uniqueSorted(catalog.flatMap((product) => product.academic?.programs ?? []));
}

export function getAcademicSubjects(): string[] {
  const catalog: readonly Product[] = products;

  return uniqueSorted(
    catalog.flatMap((product) => (product.academic?.subject ? [product.academic.subject] : [])),
  );
}

export function getProducts({
  query = '',
  category,
  type,
  minPrice,
  maxPrice,
  program,
  subject,
  semester,
  resourceType,
  condition,
  sortBy = 'recent',
}: ProductFilters = {}): Product[] {
  const normalizedQuery = normalizeText(query);

  const catalog: readonly Product[] = products;

  const result = catalog.filter((product) => {
    const productCategory = getCategoryById(product.categoryId);

    const academic = product.academic;

    const searchableText = normalizeText(
      [
        product.title,
        product.description,
        productCategory?.name ?? '',
        PRODUCT_TYPE_LABELS[product.type],
        academic?.subject ?? '',
        ...(academic?.programs ?? []),
        ...(academic?.topics ?? []),
        ...Object.values(product.attributes ?? {}),
        ...(product.type === 'digital'
          ? [product.fileFormat, ACADEMIC_RESOURCE_LABELS[product.resourceType]]
          : [product.location, PRODUCT_CONDITION_LABELS[product.condition]]),
      ].join(' '),
    );

    const matchesQuery = normalizedQuery
      .split(/\s+/)
      .filter(Boolean)
      .every((word) => searchableText.includes(word));

    const matchesCategory = !category || productCategory?.slug === category;

    const matchesType = !type || product.type === type;

    const matchesMinPrice = minPrice === undefined || product.price >= minPrice;

    const matchesMaxPrice = maxPrice === undefined || product.price <= maxPrice;

    const matchesProgram =
      !program ||
      (academic?.programs ?? []).some((item) => normalizeText(item) === normalizeText(program));

    const matchesSubject =
      !subject || normalizeText(academic?.subject ?? '') === normalizeText(subject);

    const matchesSemester = semester === undefined || academic?.recommendedSemester === semester;

    const matchesResourceType =
      !resourceType || (product.type === 'digital' && product.resourceType === resourceType);

    const matchesCondition =
      !condition || (product.type === 'physical' && product.condition === condition);

    return (
      matchesQuery &&
      matchesCategory &&
      matchesType &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesProgram &&
      matchesSubject &&
      matchesSemester &&
      matchesResourceType &&
      matchesCondition
    );
  });

  return result.sort((first, second) => {
    switch (sortBy) {
      case 'price-asc':
        return first.price - second.price;

      case 'price-desc':
        return second.price - first.price;

      case 'recent':
      default:
        return Date.parse(second.createdAt) - Date.parse(first.createdAt);
    }
  });
}

export function getRecentProducts(limit = 8): Product[] {
  return getProducts({ sortBy: 'recent' })
    .filter(
      (product) =>
        product.status === 'available' && (product.type === 'digital' || product.stock > 0),
    )
    .slice(0, Math.max(0, limit));
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return getProducts()
    .filter(
      (item) =>
        item.id !== product.id &&
        item.categoryId === product.categoryId &&
        item.status === 'available' &&
        (item.type === 'digital' || item.stock > 0),
    )
    .slice(0, Math.max(0, limit));
}
