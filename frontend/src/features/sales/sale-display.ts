import type { orderLabels, deliveryLabels } from '@/features/orders/labels';

export type Sale = {
  id: string; orderId: string; sellerId: string; reference: string; date: string;
  orderStatus: keyof typeof orderLabels; deliveryStatus: keyof typeof deliveryLabels;
  paid: boolean; title: string; type: 'PHYSICAL' | 'DIGITAL'; imageId: string | null;
  quantity: number; unitPrice: number; gross: number; commission: number | null;
  processing: number | null; net: number | null; settled: boolean; downloads: number;
  buyer: { id: string; name: string; avatarUrl: string | null; active: boolean } | null;
};
export type SaleStage = 'UNPAID' | 'ACTION' | 'DIGITAL' | 'DELIVERED' | 'CLOSED' | 'VERIFY';
export function saleStage(s: Pick<Sale,'orderStatus'|'deliveryStatus'|'paid'|'type'>): SaleStage {
  if (s.orderStatus === 'CANCELLED' || s.orderStatus === 'REFUNDED' || s.deliveryStatus === 'CANCELLED') return 'CLOSED';
  if (s.orderStatus === 'PENDING_PAYMENT') return 'UNPAID';
  if (!s.paid) return 'VERIFY';
  if (s.deliveryStatus === 'DELIVERED') return 'DELIVERED';
  return s.type === 'DIGITAL' ? 'DIGITAL' : 'ACTION';
}
export function salesStats(rows: Sale[]) {
  const paid = rows.filter(s => s.paid && saleStage(s) !== 'CLOSED' && saleStage(s) !== 'UNPAID');
  return {
    orders: new Set(rows.map(s => s.orderId)).size,
    pending: paid.filter(s => saleStage(s) === 'ACTION' || saleStage(s) === 'DIGITAL').length,
    delivered: paid.filter(s => saleStage(s) === 'DELIVERED').length,
    gross: paid.reduce((sum,s) => sum+s.gross,0),
    net: paid.reduce((sum,s) => sum+(s.net??0),0),
    missingNet: paid.some(s=>s.net===null),
  };
}
export const stageLabels: Record<SaleStage,string> = { UNPAID:'Por pagar', ACTION:'Entrega presencial', DIGITAL:'Pendiente de descarga', DELIVERED:'Entregado', CLOSED:'Cerrado', VERIFY:'Pago por verificar' };
