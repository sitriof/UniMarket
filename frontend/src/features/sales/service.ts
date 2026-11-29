import 'server-only';
import { prisma } from '@/lib/prisma';
import { expireOrders } from '@/features/orders/reservations';
import { PROVIDER } from '@/features/payments/wompi';
import type { Sale } from './sale-display';

// The seller only receives their own lines, never the buyer's full order totals.
export async function sellerDashboard(sellerId: string): Promise<Sale[]> {
  await expireOrders();
  const rows = await prisma.orderItem.findMany({
    where: { sellerId }, orderBy: [{ createdAt:'desc' },{ id:'desc' }],
    select: {
      id:true, orderId:true, sellerId:true, productTitle:true, productType:true,
      quantity:true, unitPrice:true, subtotal:true, deliveryStatus:true,
      commissionAmount:true, sellerProcessingFee:true, sellerNetAmount:true, simulatedPayoutId:true,
      _count:{select:{downloadEvents:true}},
      product:{select:{moderatedAt:true, images:{select:{id:true},orderBy:{position:'asc'},take:1}}},
      order:{select:{reference:true, status:true, createdAt:true,
        payments:{where:{provider:PROVIDER,status:'APPROVED'},select:{id:true},take:1},
        buyer:{select:{id:true,name:true,avatarKey:true,status:true}},
      }},
    },
  });
  return rows.map(r=>{
    const paid = ['CONFIRMED','COMPLETED'].includes(r.order.status) && r.order.payments.length>0;
    const u = r.order.buyer;
    // Do not expose customer identity before payment or on closed/cancelled lines.
    const buyer = paid && r.deliveryStatus !== 'CANCELLED' ? {
      id:u.id, name:u.name, active:u.status==='ACTIVE',
      avatarUrl:u.status==='ACTIVE' && u.avatarKey ? `/api/v1/profiles/${u.id}/avatar?v=${encodeURIComponent(u.avatarKey)}` : null,
    } : null;
    return {id:r.id, orderId:r.orderId, sellerId:r.sellerId, reference:r.order.reference,
      date:r.order.createdAt.toISOString(), orderStatus:r.order.status, deliveryStatus:r.deliveryStatus, paid,
      title:r.productTitle, type:r.productType, imageId:r.product.moderatedAt?null:r.product.images[0]?.id??null,
      quantity:r.quantity, unitPrice:r.unitPrice, gross:r.subtotal, commission:r.commissionAmount,
      processing:r.sellerProcessingFee, net:r.sellerNetAmount, settled:!!r.simulatedPayoutId,
      downloads:r._count.downloadEvents, buyer};
  });
}
