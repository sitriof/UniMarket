import 'server-only';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';

export const RESERVATION_MINUTES = 30;
export async function orderTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try { return await prisma.$transaction(fn, { isolationLevel: 'Serializable', timeout: 15000 }); }
    catch (e) {
      if (typeof e === 'object' && e !== null && 'code' in e && e.code === 'P2034' && attempt < 3) continue;
      throw e;
    }
  }
}
// Solo pedidos sin intento de pago: el siguiente paquete conciliará pagos antes de liberar.
export async function releaseOrder(tx: Prisma.TransactionClient, id: string, buyerId?: string, expired = false) {
  const changed = await tx.order.updateMany({ where: {
    id, ...(buyerId ? { buyerId } : {}), status: 'PENDING_PAYMENT', payments: { none: {} },
    ...(expired ? { expiresAt: { lte: new Date() } } : {}),
  }, data: { status: 'CANCELLED' } });
  if (!changed.count) return false;
  const lines = await tx.orderItem.findMany({ where: { orderId: id }, orderBy: { productId: 'asc' } });
  for (const line of lines) {
    if (line.productType !== 'PHYSICAL') continue;
    await tx.product.update({ where: { id: line.productId }, data: { stock: { increment: line.quantity } } });
    await tx.product.updateMany({ where: { id: line.productId, status: 'RESERVED' }, data: { status: 'AVAILABLE' } });
  }
  await tx.orderItem.updateMany({ where: { orderId: id }, data: { deliveryStatus: 'CANCELLED' } });
  await tx.tutoringBooking.updateMany({where:{orderId:id,status:'PENDING_PAYMENT'},data:{status:'CANCELLED'}});
  return true;
}
export async function expireOrders() {
  const rows = await prisma.order.findMany({ where: { status: 'PENDING_PAYMENT', expiresAt: { lte: new Date() }, payments: { none: {} } }, select: { id: true }, take: 100, orderBy: { expiresAt: 'asc' } });
  for (const row of rows) await orderTransaction(tx => releaseOrder(tx, row.id, undefined, true));
}
