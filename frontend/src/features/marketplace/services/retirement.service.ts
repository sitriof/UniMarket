import 'server-only';
import { expireOrders, orderTransaction } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';
import { openProductOrderWhere, openTutoringBookingWhere, retirementBlock } from './retirement-rules';

// Tombstones preserve FK references, paid downloads, reviews and audit evidence.
// Serializable transactions also conflict with concurrent purchases/reservations.
export async function retireProduct(sellerId: string, id: string) {
  await expireOrders();
  return orderTransaction(async tx => {
    const product = await tx.product.findFirst({ where: { id, sellerId, deletedAt: null }, select: { status: true, moderatedAt: true, _count: { select: { orderItems: { where: openProductOrderWhere } } } } });
    if (!product) throw new ShoppingError('Publicación no encontrada.', 404);
    const reason = retirementBlock({ moderated: !!product.moderatedAt, reserved: product.status === 'RESERVED', openActivity: product._count.orderItems > 0 });
    if (reason) throw new ShoppingError(reason, 409);
    const changed = await tx.product.updateMany({ where: { id, sellerId, deletedAt: null, moderatedAt: null, status: { not: 'RESERVED' }, orderItems: { none: openProductOrderWhere } }, data: { deletedAt: new Date(), status: 'UNAVAILABLE' } });
    if (changed.count !== 1) throw new ShoppingError('La publicación cambió. Actualiza la página.', 409);
    return { deleted: true };
  });
}
export async function retireTutoring(tutorId: string, id: string) {
  await expireOrders();
  return orderTransaction(async tx => {
    const service = await tx.tutoringService.findFirst({ where: { id, tutorId, deletedAt: null }, select: { moderatedAt: true, _count: { select: { bookings: { where: openTutoringBookingWhere } } } } });
    if (!service) throw new ShoppingError('Tutoría no encontrada.', 404);
    const reason = retirementBlock({ moderated: !!service.moderatedAt, openActivity: service._count.bookings > 0 });
    if (reason) throw new ShoppingError(reason, 409);
    const changed = await tx.tutoringService.updateMany({ where: { id, tutorId, deletedAt: null, moderatedAt: null, bookings: { none: openTutoringBookingWhere } }, data: { deletedAt: new Date(), isActive: false } });
    if (changed.count !== 1) throw new ShoppingError('El servicio cambió. Actualiza la página.', 409);
    await tx.tutoringSlot.updateMany({ where: { serviceId: id, isActive: true }, data: { isActive: false } });
    return { deleted: true };
  });
}
