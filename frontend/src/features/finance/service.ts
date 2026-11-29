import 'server-only';
import { prisma } from '@/lib/prisma';
import { orderTransaction } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';
import { commercial } from '@/config/commercial';
import { payoutQuote } from './calculation';
import { summarizeIncome, type IncomeMovement } from './dashboard-data';
const paidEligible = { order: { status: { in: ['CONFIRMED', 'COMPLETED'] as ('CONFIRMED'|'COMPLETED')[] }, commercialVersion: commercial.version, payments: { some: { provider: 'WOMPI_SANDBOX', status: 'APPROVED' as const } } }, sellerNetAmount: { not: null } };
const eligible = { ...paidEligible, simulatedPayoutId: null };
export async function income(sellerId: string) {
  const financeSelect = { id: true, sellerNetAmount: true, commissionAmount: true, sellerProcessingFee: true, simulatedPayoutId: true, order: { select: { reference: true, confirmedAt: true, createdAt: true } } } as const;
  // Consistent read of movements and disbursements, without changing settlement rules.
  const [items, payouts, bookings] = await prisma.$transaction([
    prisma.orderItem.findMany({ where: { sellerId, ...paidEligible, deliveryStatus: { not: 'CANCELLED' } }, select: { ...financeSelect, productTitle: true, productType: true, subtotal: true, deliveryStatus: true } }),
    prisma.simulatedPayout.findMany({ where: { sellerId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], select: { id: true, grossAmount: true, fee: true, netAmount: true, createdAt: true } }),
    prisma.tutoringBooking.findMany({ where: { ...paidEligible, service: { tutorId: sellerId }, status: { in: ['CONFIRMED','COMPLETED'] } }, select: { ...financeSelect, status: true, titleSnapshot: true, amount: true, service: { select: { title: true } } } }),
  ], { isolationLevel: 'RepeatableRead' });
  const movements: IncomeMovement[] = [];
  for (const i of items) {
    movements.push({ id: i.id, title: i.productTitle, kind: i.productType, date: (i.order.confirmedAt ?? i.order.createdAt).toISOString(), reference: i.order.reference, gross: i.subtotal, commission: i.commissionAmount ?? 0, processing: i.sellerProcessingFee ?? 0, net: i.sellerNetAmount ?? 0, state: i.simulatedPayoutId ? 'SETTLED' : i.deliveryStatus === 'DELIVERED' ? 'AVAILABLE' : 'PENDING' });
  }
  for (const b of bookings) {
    if (!b.order) continue;
    movements.push({ id: b.id, title: b.titleSnapshot || b.service.title, kind: 'TUTORING', date: (b.order.confirmedAt ?? b.order.createdAt).toISOString(), reference: b.order.reference, gross: b.amount, commission: b.commissionAmount ?? 0, processing: b.sellerProcessingFee ?? 0, net: b.sellerNetAmount ?? 0, state: b.simulatedPayoutId ? 'SETTLED' : b.status === 'COMPLETED' ? 'AVAILABLE' : 'PENDING' });
  }
  return summarizeIncome(movements, payouts.map(p => ({ ...p, createdAt: p.createdAt.toISOString() })), new Date());
}
export async function simulatePayout(sellerId: string) {
  return orderTransaction(async tx=>{
    const last=await tx.simulatedPayout.findFirst({where:{sellerId},orderBy:{createdAt:'desc'}});
    if(last && Date.now()-last.createdAt.getTime()<7*86400000) throw new ShoppingError('Solo un desembolso simulado cada siete días.');
    const items=await tx.orderItem.findMany({where:{sellerId,...eligible,deliveryStatus:'DELIVERED'},select:{id:true,sellerNetAmount:true}});
    const bookings=await tx.tutoringBooking.findMany({where:{...eligible,service:{tutorId:sellerId},status:'COMPLETED'},select:{id:true,sellerNetAmount:true}});
    const gross=[...items,...bookings].reduce((s,i)=>s+(i.sellerNetAmount??0),0);
    if(gross<commercial.minimumPayout || gross>commercial.maxAmount) throw new ShoppingError('Saldo fuera de los límites de desembolso.');
    const q=payoutQuote(gross);
    const p=await tx.simulatedPayout.create({data:{sellerId,grossAmount:gross,fee:q.fee,netAmount:q.net}});
    const result=await tx.orderItem.updateMany({where:{sellerId, id:{in:items.map(i=>i.id)},simulatedPayoutId:null},data:{simulatedPayoutId:p.id}});
    if(result.count!==items.length) throw new ShoppingError('El saldo cambió.');
    const booked=await tx.tutoringBooking.updateMany({where:{id:{in:bookings.map(b=>b.id)},service:{tutorId:sellerId},simulatedPayoutId:null,status:'COMPLETED'},data:{simulatedPayoutId:p.id}});
    if(booked.count!==bookings.length)throw new ShoppingError('El saldo cambió.');
    return p;
  });
}
