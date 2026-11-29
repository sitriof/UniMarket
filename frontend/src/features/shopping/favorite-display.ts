import type { FavoriteProduct } from './types';

export type FavoriteAvailability = 'ALL' | 'AVAILABLE' | 'UNAVAILABLE';
export type FavoriteKind = 'ALL' | 'PHYSICAL' | 'DIGITAL';
export type FavoriteSort = 'RECENT' | 'PRICE_ASC' | 'PRICE_DESC' | 'NAME';
export const FAVORITE_PAGE_SIZE = 12;

export function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-CO').trim();
}

export function filterFavorites(items: FavoriteProduct[], query: string, availability: FavoriteAvailability, kind: FavoriteKind, category: string, sort: FavoriteSort) {
  const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const rows = items.filter(item => {
    const text = normalizeSearch([item.title, item.category, item.sellerName].filter(Boolean).join(' '));
    return words.every(word => text.includes(word)) &&
      (availability === 'ALL' || item.available === (availability === 'AVAILABLE')) &&
      (kind === 'ALL' || item.type === kind) && (!category || item.category === category);
  });
  if (sort === 'PRICE_ASC') rows.sort((a,b) => a.price - b.price);
  if (sort === 'PRICE_DESC') rows.sort((a,b) => b.price - a.price);
  if (sort === 'NAME') rows.sort((a,b) => a.title.localeCompare(b.title, 'es-CO'));
  return rows;
}

export function favoriteCounts(items: FavoriteProduct[]) {
  const available = items.filter(item => item.available).length;
  return { total: items.length, available, unavailable: items.length - available,
    digital: items.filter(item => item.type === 'DIGITAL').length };
}
