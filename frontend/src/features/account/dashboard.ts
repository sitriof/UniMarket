import 'server-only';

import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';
import { unread } from '@/features/messages/service';
import { myProfile } from '@/features/profiles/service';

const paid = {
  status: { in: ['CONFIRMED', 'COMPLETED'] },
  payments: { some: { provider: 'WOMPI_SANDBOX', status: 'APPROVED' } },
} satisfies Prisma.OrderWhereInput;

// Read-only dashboard. Every query is scoped to the authenticated account.
export async function accountDashboard(userId: string) {
  const [profile, orders, saved, messages, publications, deliveries, sessions] = await Promise.all([
    myProfile(userId),
    prisma.order.count({ where: { buyerId: userId } }),
    prisma.favorite.count({ where: { userId } }),
    unread(userId),
    prisma.product.count({ where: { sellerId: userId, deletedAt: null } }),
    prisma.orderItem.count({ where: { sellerId: userId, order: paid, deliveryStatus: { in: ['PENDING', 'COORDINATING', 'READY'] } } }),
    prisma.tutoringBooking.count({ where: { service: { tutorId: userId }, order: paid, status: 'CONFIRMED' } }),
  ]);
  return { profile, orders, saved, messages, publications, deliveries, sessions };
}
