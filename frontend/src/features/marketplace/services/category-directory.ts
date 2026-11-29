import 'server-only';

import { connection } from 'next/server';
import { prisma } from '@/lib/prisma';
import { expireOrders } from '@/features/orders/reservations';
import { mapCategory } from '../mappers/category.mapper';
import { publicProductWhere } from './catalog.service';
import type { CategorySummary } from '../utils/category-display';

export async function categoryDirectory(): Promise<CategorySummary[]> {
  await connection();
  await expireOrders();
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    include: { _count: { select: { products: { where: publicProductWhere } } } },
  });
  return categories.map(c => ({ ...mapCategory(c), availableCount: c._count.products }));
}
