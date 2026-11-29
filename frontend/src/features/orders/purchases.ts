import 'server-only';
import { prisma } from '@/lib/prisma';
import { expireOrders } from './reservations';
import { orderSelect, itemSelect } from './service';

// Presentation-specific selection; the REST response contracts remain unchanged.
const person = { id: true, name: true, status: true } as const;
const purchaseSelect = {
  ...orderSelect,
  items: { select: { ...itemSelect, productId: true, seller: { select: person }, product: { select: {
    moderatedAt: true, images: { select: { id: true }, orderBy: { position: 'asc' }, take: 1 },
  } } } },
  bookings: { select: { ...orderSelect.bookings.select, serviceId: true, service: { select: {
    ...orderSelect.bookings.select.service.select, tutor: { select: person },
  } } } },
} as const;

export async function purchases(userId: string) {
  await expireOrders();
  return prisma.order.findMany({ where: { buyerId: userId }, select: purchaseSelect, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] });
}
export async function purchase(userId: string, id: string) {
  await expireOrders();
  return prisma.order.findFirst({ where: { id, buyerId: userId }, select: purchaseSelect });
}
export type Purchase = Awaited<ReturnType<typeof purchases>>[number];
