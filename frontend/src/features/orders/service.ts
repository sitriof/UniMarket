import 'server-only';
import { commercial } from '@/config/commercial';
import {priceCoupon} from '@/features/growth/coupons';
import { allocateFees } from '@/features/finance/calculation';
import { prisma } from '@/lib/prisma';
import { ShoppingError } from '@/features/shopping/service';
import { publicProductWhere } from '@/features/marketplace/services/catalog.service';
import { expireOrders, orderTransaction, releaseOrder, RESERVATION_MINUTES } from './reservations';
import type { CheckoutInput } from './schema';

export async function createOrder(userId: string, input: CheckoutInput) {
  await expireOrders();
  return orderTransaction(async tx => {
    const existing = await tx.order.findFirst({ where: { buyerId: userId, reference: input.reference }, select: { id: true } });
    if (existing) return existing;
    const pending = await tx.order.findFirst({ where: { buyerId: userId, status: 'PENDING_PAYMENT' }, select: { id: true } });
    if (pending) throw new ShoppingError('Ya tienes un pedido pendiente. Consúltalo en Mis compras.');
    const rows = await tx.cartItem.findMany({ where: { cart: { userId } }, orderBy: { productId: 'asc' }, include: { product: true } });
    if (!rows.length || rows.length !== input.items.length) throw new ShoppingError('El carrito cambió. Actualiza el checkout.');
    const expected = new Map(input.items.map(i => [i.id, i]));
    let total = 0;
    const lines = [];
    for (const row of rows) {
      const p = row.product;
      const e = expected.get(row.id);
      if (!e || e.quantity !== row.quantity || e.price !== p.price) throw new ShoppingError('El precio o la cantidad cambió. Actualiza el checkout.');
      if (p.sellerId === userId || p.currency !== 'COP' || p.price < 1 || row.quantity < 1 || row.quantity > 1000) throw new ShoppingError('Producto o cantidad no válidos.');
      if (p.type === 'DIGITAL' && row.quantity !== 1) throw new ShoppingError('Solo una unidad por recurso digital.');
      const available = await tx.product.findFirst({ where: { ...publicProductWhere, id: p.id }, select: { id: true } });
      if (!available) throw new ShoppingError('Un producto ya no está disponible.');
      if (p.type === 'PHYSICAL') {
        const stock = p.stock ?? 0;
        if (stock < row.quantity) throw new ShoppingError('Inventario insuficiente.');
        const result = await tx.product.updateMany({ where: { id: p.id, updatedAt: p.updatedAt, status: 'AVAILABLE', stock: { gte: row.quantity } }, data: { stock: { decrement: row.quantity }, status: stock === row.quantity ? 'RESERVED' : 'AVAILABLE' } });
        if (result.count !== 1) throw new ShoppingError('El inventario cambió. Intenta nuevamente.');
      }
      const subtotal = p.price * row.quantity;
      total += subtotal;
      if (total > 2147483647) throw new ShoppingError('El total supera el límite permitido.');
      lines.push({ productId: p.id, sellerId: p.sellerId, productTitle: p.title, productType: p.type, quantity: row.quantity, unitPrice: p.price, subtotal });
    }
    const grossCommission=lines.reduce((s,l)=>s+Math.round(l.subtotal*commercial.productCommissionBps/10000),0);
    const {q,couponId}=await priceCoupon(tx,userId,'PRODUCTS',total,grossCommission,input.couponCode);
    if (total < commercial.minimumPurchase || q.total > commercial.maxAmount) throw new ShoppingError('Importe fuera de los límites de compra.');
    if (q.total !== input.total) throw new ShoppingError('El total cambió. Actualiza el checkout.');
    const fees = allocateFees(lines,q.discount);
    const order = await tx.order.create({ data: { buyerId: userId, reference: input.reference, totalAmount: q.total, merchandiseSubtotal: total, discountAmount:q.discount,couponId,couponCode:q.code, buyerProcessingFee: q.buyerFee, processingFee: q.processingFee, commercialVersion: commercial.version, expiresAt: new Date(Date.now() + RESERVATION_MINUTES * 60000), items: { create: lines.map((line, index) => ({ ...line, ...fees[index] })) } }, select: { id: true } });
    await tx.cartItem.deleteMany({ where: { cart: { userId }, id: { in: rows.map(r => r.id) } } });
    return order;
  });
}
export async function cancelOrder(userId: string, id: string) {
  await expireOrders();
  const result = await orderTransaction(tx => releaseOrder(tx, id, userId));
  if (!result) throw new ShoppingError('No se puede cancelar este pedido.');
}
export const itemSelect = { id: true, orderId: true, sellerId: true, productTitle: true, productType: true, quantity: true, unitPrice: true, subtotal: true, deliveryStatus: true, review:{select:{rating:true}}, _count: { select: { downloadEvents: true } } } as const;
export const orderSelect = { profileReviews:{select:{targetUserId:true,role:true,rating:true}}, id: true, reference: true, status: true, totalAmount: true, merchandiseSubtotal: true,discountAmount:true,couponCode:true, buyerProcessingFee: true, currency: true, createdAt: true, expiresAt: true, payments: { select: { status: true, providerTransactionId: true }, orderBy: { createdAt: 'desc' }, take: 1 }, bookings:{select:{id:true,startsAt:true,endsAt:true,status:true,titleSnapshot:true,modalitySnapshot:true,amount:true,review:{select:{rating:true}},service:{select:{title:true,tutorId:true}}}}, items: { select: itemSelect } } as const;
export async function listOrders(userId: string) {
  await expireOrders();
  return prisma.order.findMany({ where: { buyerId: userId }, select: orderSelect, orderBy: { createdAt: 'desc' } });
}
export async function getOrder(userId: string, id: string) {
  await expireOrders();
  return prisma.order.findFirst({ where: { id, buyerId: userId }, select: orderSelect });
}
export async function listSales(userId: string) {
  await expireOrders();
  return prisma.orderItem.findMany({ where: { sellerId: userId }, select: { ...itemSelect, commissionAmount: true, sellerProcessingFee: true, sellerNetAmount: true, order: { select: { reference: true, status: true, createdAt: true } } }, orderBy: { createdAt: 'desc' } });
}
