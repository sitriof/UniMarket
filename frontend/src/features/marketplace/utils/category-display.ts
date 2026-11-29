import type { Category } from '../types/marketplace';

export type CategorySummary = Category & { readonly availableCount: number };
export type CategorySort = 'name' | 'offer';

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-CO').trim();
}

function byName(a: CategorySummary, b: CategorySummary) {
  return a.name.localeCompare(b.name, 'es-CO', { sensitivity: 'base' }) || a.id.localeCompare(b.id);
}

export function categoryTotals(categories: readonly CategorySummary[]) {
  return {
    categories: categories.length,
    withOffer: categories.filter(c => c.availableCount > 0).length,
    products: categories.reduce((sum, c) => sum + c.availableCount, 0),
  };
}

export function filterCategories(categories: readonly CategorySummary[], query = '', onlyAvailable = false, sort: CategorySort = 'name') {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return categories.filter(c => {
    if (onlyAvailable && c.availableCount === 0) return false;
    const content = normalize(`${c.name} ${c.description}`);
    return terms.every(term => content.includes(term));
  }).sort((a, b) => (sort === 'offer' ? b.availableCount - a.availableCount : 0) || byName(a, b));
}

export function featuredCategories(categories: readonly CategorySummary[]) {
  return filterCategories(categories, '', true, 'offer').slice(0, 3);
}

export function categoryHref(slug: string) {
  return '/productos?' + new URLSearchParams({ categoria: slug }).toString();
}
