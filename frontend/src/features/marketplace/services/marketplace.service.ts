import 'server-only';

import { connection } from 'next/server';
import * as catalog from './catalog.service';
import type { Product, ProductFilters } from '../types/marketplace';

export async function getCategories() {
  await connection();
  return catalog.getCategories();
}
export async function getCategoryById(id: string) {
  await connection();
  return catalog.getCategoryById(id);
}
export async function getCategoryBySlug(slug: string) {
  await connection();
  return catalog.getCategoryBySlug(slug);
}
export async function getProductBySlug(slug: string) {
  await connection();
  return catalog.getProductBySlug(slug);
}
export async function getAcademicPrograms() {
  await connection();
  return catalog.getAcademicPrograms();
}
export async function getAcademicSubjects(program?: string) {
  await connection();
  return catalog.getAcademicSubjects(program);
}
export async function getProducts(filters: ProductFilters = {}) {
  await connection();
  return catalog.getProducts(filters);
}
export async function getRecentProducts(limit = 8) {
  await connection();
  return limit <= 0 ? [] : catalog.getRecentProducts(limit);
}
export async function getRelatedProducts(product: Product, limit = 4) {
  await connection();
  return limit <= 0 ? [] : catalog.getRelatedProducts(product.id, product.categoryId, limit);
}
