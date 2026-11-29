import { orderLabels } from './labels';
export type PurchaseStatus = keyof typeof orderLabels;
export const statusStyles: Record<PurchaseStatus, string> = {
  PENDING_PAYMENT: 'bg-warning-background text-warning-foreground',
  CONFIRMED: 'bg-info-background text-info-foreground',
  COMPLETED: 'bg-success-background text-success-foreground',
  CANCELLED: 'bg-background text-muted',
  REFUNDED: 'bg-background text-muted',
};
export const bookingLabels = { PENDING_PAYMENT: 'Pendiente de pago', CONFIRMED: 'Reservada', COMPLETED: 'Completada', CANCELLED: 'Cancelada' } as const;
export const paymentLabels: Record<string,string> = { APPROVED: 'Aprobado', PENDING: 'En verificación', DECLINED: 'Rechazado', ERROR: 'Error de pago', CANCELLED: 'Anulado', REFUNDED: 'Reembolsado' };
export type PurchasePreview = { id: string; title: string; type: 'PHYSICAL' | 'DIGITAL' | 'TUTORING'; imageId: string | null; counterpart: string; detail: string };
export type PurchaseSummary = { id: string; reference: string; status: PurchaseStatus; totalAmount: number; discountAmount: number; couponCode: string | null; createdAt: string; paymentStatus: string | null; entries: PurchasePreview[] };
