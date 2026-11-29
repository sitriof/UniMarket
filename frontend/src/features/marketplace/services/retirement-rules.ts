import type { Prisma } from '@/generated/prisma/client';

// Keep the same predicates in the owner UI and in the transactional deletion.
export const openProductOrderWhere = {
  OR: [
    { order: { status: 'PENDING_PAYMENT' } },
    { order: { status: { in: ['CONFIRMED', 'COMPLETED'] } }, deliveryStatus: { notIn: ['DELIVERED', 'CANCELLED'] } },
  ],
} satisfies Prisma.OrderItemWhereInput;
export const openTutoringBookingWhere = {
  status: { in: ['PENDING_PAYMENT', 'CONFIRMED'] },
} satisfies Prisma.TutoringBookingWhereInput;

export function retirementBlock(reason: { moderated: boolean; reserved?: boolean; openActivity: boolean }): string | null {
  if (reason.moderated) return 'No puedes eliminar un registro moderado. Contacta con soporte.';
  if (reason.reserved || reason.openActivity) return 'Hay pedidos, entregas o reservas pendientes. Resuélvelos antes de eliminar.';
  return null;
}
