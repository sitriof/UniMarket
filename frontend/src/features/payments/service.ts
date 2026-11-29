import 'server-only';
import { randomUUID } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import { ShoppingError } from '@/features/shopping/service';
import { orderTransaction, expireOrders } from '@/features/orders/reservations';
import { checkoutUrl, config, fetchTransaction, PROVIDER } from './wompi';
export async function startPayment(userId:string, orderId:string) {
 config(); await expireOrders();
 return orderTransaction(async tx=>{
  const order=await tx.order.findFirst({where:{id:orderId,buyerId:userId},include:{payments:true,bookings:true}});
  if(!order || order.status!=='PENDING_PAYMENT' || order.currency!=='COP' || !order.commercialVersion) throw new ShoppingError('Pedido no disponible para pago.');
  if(order.payments.some(p=>p.provider!==PROVIDER||p.status==='APPROVED'))throw new ShoppingError('El pedido tiene otro pago registrado.');
  if(order.bookings.some(b=>b.status!=='PENDING_PAYMENT'||b.startsAt<=new Date()))throw new ShoppingError('El horario de la tutoría ya comenzó. Consulta cualquier intento previo.');
  const pending=order.payments.find(p=>p.status==='PENDING');
  if(pending){
   if(pending.providerTransactionId) throw new ShoppingError('Ya existe una transacción. Consulta su estado antes de continuar.');
   if(pending.amount!==order.totalAmount || pending.currency!==order.currency) throw new ShoppingError('El intento no coincide con el pedido.',409);
   return {url:checkoutUrl(pending,orderId)};
  }
  if(!order.payments.length && (!order.expiresAt || order.expiresAt<=new Date()))throw new ShoppingError('La reserva venció.');
  const payment=await tx.payment.create({data:{orderId,provider:PROVIDER,reference:'UM-'+randomUUID(),amount:order.totalAmount,currency:'COP'}});
  return {url:checkoutUrl(payment,orderId)};
 });
}
export async function reconcile(id:string, owner?:{userId:string;orderId:string}) {
 const t=await fetchTransaction(id);
 const statusMap={APPROVED:'APPROVED',DECLINED:'DECLINED',VOIDED:'CANCELLED',ERROR:'ERROR',PENDING:'PENDING'} as const;
 const status=statusMap[t.status as keyof typeof statusMap];
 if(!status)throw new ShoppingError('Estado de Wompi no reconocido.',502);
 return orderTransaction(async tx=>{
  const p=await tx.payment.findUnique({where:{reference:t.reference},include:{order:{include:{items:true}}}});
  if(!p || p.provider!==PROVIDER || (owner&&(p.order.buyerId!==owner.userId||p.orderId!==owner.orderId)))throw new ShoppingError('Transacción no asociada a este pedido.',404);
  if(t.currency!==p.currency || t.amount_in_cents!==p.amount*100 || p.amount!==p.order.totalAmount || (p.providerTransactionId&&p.providerTransactionId!==t.id))throw new ShoppingError('Los datos de pago no coinciden.',409);
  if(p.status==='APPROVED')return {status:p.status};
  if(p.status!=='PENDING' && status!==p.status)throw new ShoppingError('Cambio de estado inesperado; requiere revisión.',409);
  if(status==='APPROVED' && p.order.status!=='PENDING_PAYMENT')throw new ShoppingError('Pago aprobado en pedido no pendiente; requiere revisión.',409);
  await tx.payment.update({where:{id:p.id},data:{providerTransactionId:t.id,status,paymentMethod:typeof t.payment_method_type==='string'?t.payment_method_type.slice(0,80):null,...(status==='APPROVED'?{paidAt:new Date()}:{})}});
  if(status==='APPROVED'){
   await tx.order.update({where:{id:p.orderId},data:{status:'CONFIRMED',confirmedAt:new Date(),expiresAt:null}});
   await tx.tutoringBooking.updateMany({where:{orderId:p.orderId,status:'PENDING_PAYMENT'},data:{status:'CONFIRMED'}});
   for(const line of p.order.items){if(line.productType==='PHYSICAL'){
    const other=await tx.orderItem.count({where:{productId:line.productId,order:{status:'PENDING_PAYMENT'}}});
    if(!other)await tx.product.updateMany({where:{id:line.productId,status:'RESERVED',stock:0},data:{status:'SOLD'}});
   }}
  }
  return {status};
 });
}
export async function refreshPayment(userId:string,orderId:string,id?:string){
 const order=await prisma.order.findFirst({where:{id:orderId,buyerId:userId},select:{payments:{where:{provider:PROVIDER},orderBy:{createdAt:'desc'},take:1}}});
 if(!order)throw new ShoppingError('Pedido no encontrado.',404);
 const p=order.payments[0];
 if(!p)throw new ShoppingError('No hay intento de pago.');
 const transactionId=id||p.providerTransactionId;
 if(!transactionId)throw new ShoppingError('Introduce el identificador de la transacción que aparece en Wompi Sandbox.');
 return reconcile(transactionId,{userId,orderId});
}
