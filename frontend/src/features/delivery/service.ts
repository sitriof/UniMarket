import 'server-only';
import type { Prisma } from '@/generated/prisma/client';
import { prisma } from '@/lib/prisma';
import { readStorageFile } from '@/lib/storage';
import { orderTransaction } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';
const paid = {
  status: { in: ['CONFIRMED', 'COMPLETED'] as ('CONFIRMED' | 'COMPLETED')[] },
  payments: { some: { provider: 'WOMPI_SANDBOX', status: 'APPROVED' as const } },
};
export async function finish(tx: Prisma.TransactionClient, orderId: string) {
  const remaining = await tx.orderItem.count({
    where: { orderId, deliveryStatus: { not: 'DELIVERED' } },
  });
  if (!remaining)
    await tx.order.updateMany({
      where: { id: orderId, status: 'CONFIRMED' },
      data: { status: 'COMPLETED' },
    });
}
export async function advance(
  userId: string,
  id: string,
  action: 'coordinate' | 'ready',
) {
  return orderTransaction(async (tx) => {
    const item = await tx.orderItem.findFirst({
      where: {
        id,
        productType: 'PHYSICAL',
        order: paid,
        sellerId: userId,
      },
    });
    if (!item) throw new ShoppingError('Entrega no disponible.', 404);
    const from =
      action === 'coordinate' ? 'PENDING' : 'COORDINATING';
    const to =
      action === 'coordinate' ? 'COORDINATING' : 'READY';
    if (item.deliveryStatus === to) return { status: to };
    if (item.deliveryStatus !== from) throw new ShoppingError('Estado de entrega no válido.', 409);
    const changed = await tx.orderItem.updateMany({
      where: { id, deliveryStatus: from },
      data: { deliveryStatus: to },
    });
    if (!changed.count) throw new ShoppingError('La entrega cambió.', 409);
    return { status: to };
  });
}
export async function download(userId: string, id: string) {
  const where = {
    id,
    productType: 'DIGITAL' as const,
    deliveryStatus: { in: ['PENDING', 'DELIVERED'] as ('PENDING' | 'DELIVERED')[] },
    order: { ...paid, buyerId: userId },
  };
  const item = await prisma.orderItem.findFirst({
    where,
    include: { product: { include: { files: true } } },
  });
  const file = item?.product.files[0];
  if (!item || !file) throw new ShoppingError('Recurso no disponible.', 404);
  const data = await readStorageFile('digital', file.storageKey);
  await orderTransaction(async (tx) => {
    const current = await tx.orderItem.findFirst({ where, select: { id: true, orderId: true } });
    if (!current) throw new ShoppingError('Recurso no disponible.', 404);
    await tx.downloadEvent.create({ data: { orderItemId: id } });
    await tx.orderItem.updateMany({
      where: { id, deliveryStatus: 'PENDING' },
      data: { deliveryStatus: 'DELIVERED' },
    });
    await finish(tx, current.orderId);
  });
  return { data, name: file.originalName };
}
