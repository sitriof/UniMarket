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

export function getProducts({
  query = '',
  category,
  type,
  minPrice,
  maxPrice,
  sortBy = 'recent',
}: ProductFilters = {}): Product[] {
  const normalizedQuery = normalizeText(query);

  const result = products.filter((product) => {
    const productCategory = getCategoryById(product.categoryId);

    const searchableText = normalizeText(
      [product.title, product.description, productCategory?.name ?? ''].join(' '),
    );

    const matchesQuery = !normalizedQuery || searchableText.includes(normalizedQuery);

    const matchesCategory = !category || productCategory?.slug === category;

    const matchesType = !type || product.type === type;

    const matchesMinPrice = minPrice === undefined || product.price >= minPrice;

    const matchesMaxPrice = maxPrice === undefined || product.price <= maxPrice;

    return matchesQuery && matchesCategory && matchesType && matchesMinPrice && matchesMaxPrice;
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
    .filter((product) => product.status === 'available')
    .slice(0, Math.max(0, limit));
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return getProducts()
    .filter(
      (item) =>
        item.id !== product.id &&
        item.categoryId === product.categoryId &&
        item.status === 'available',
    )
    .slice(0, Math.max(0, limit));
}
