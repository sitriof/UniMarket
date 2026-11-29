import 'server-only';
import { prisma } from '@/lib/prisma';
import { orderTransaction, expireOrders } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';
import { commercial } from '@/config/commercial';
import {priceCoupon} from '@/features/growth/coupons';
export async function reserve(studentId:string, slotId:string, modality:'VIRTUAL'|'PRESENCIAL', expectedPrice:number,couponCode?:string,expectedTotal?:number){
 await expireOrders();
 return orderTransaction(async tx=>{
  const slot=await tx.tutoringSlot.findFirst({where:{id:slotId,isActive:true,startsAt:{gt:new Date(Date.now()+30*60000)},service:{isActive:true,moderatedAt:null,deletedAt:null,tutor:{status:'ACTIVE'}}},include:{service:true}});
  if(!slot||slot.service.tutorId===studentId)throw new ShoppingError('Horario no disponible.',409);
  if(slot.service.hourlyPrice!==expectedPrice)throw new ShoppingError('La tarifa cambió. Actualiza el catálogo.',409);
  if(slot.service.modality!=='MIXTA'&&slot.service.modality!==modality)throw new ShoppingError('Modalidad no disponible.');
  const pending=await tx.order.findFirst({where:{buyerId:studentId,status:'PENDING_PAYMENT'},select:{id:true}});
  if(pending)throw new ShoppingError('Ya tienes un pedido pendiente. Consúltalo en Mis compras.',409);
  const overlap=await tx.tutoringBooking.findFirst({where:{status:{in:['PENDING_PAYMENT','CONFIRMED','COMPLETED']},startsAt:{lt:slot.endsAt},endsAt:{gt:slot.startsAt},OR:[{slotId},{studentId},{service:{tutorId:studentId}},{studentId:slot.service.tutorId},{service:{tutorId:slot.service.tutorId}}]},select:{id:true}});
  if(overlap)throw new ShoppingError('El horario ya no está disponible o coincide con otra reserva.',409);
  const amount=slot.service.hourlyPrice,commissionAmount=Math.round(amount*commercial.tutoringCommissionBps/10000);
  const {q,couponId}=await priceCoupon(tx,studentId,'TUTORING',amount,commissionAmount,couponCode);
  if(expectedTotal!==undefined&&expectedTotal!==q.total)throw new ShoppingError('El total cambió. Verifica el cupón nuevamente.',409);
  const order=await tx.order.create({data:{buyerId:studentId,totalAmount:q.total,merchandiseSubtotal:amount,discountAmount:q.discount,couponCode:q.code,couponId,buyerProcessingFee:q.buyerFee,processingFee:q.processingFee,commercialVersion:commercial.version,expiresAt:new Date(Date.now()+30*60000),bookings:{create:{serviceId:slot.serviceId,studentId,slotId,startsAt:slot.startsAt,endsAt:slot.endsAt,amount,titleSnapshot:slot.service.title,modalitySnapshot:modality,commissionAmount,sellerProcessingFee:q.sellerFee,sellerNetAmount:amount-commissionAmount-q.sellerFee}}},select:{id:true}});
  return order;
 });
}
export async function tutorBookings(tutorId:string){await expireOrders();return prisma.tutoringBooking.findMany({where:{service:{tutorId},orderId:{not:null},status:{in:['CONFIRMED','COMPLETED']},order:{status:{in:['CONFIRMED','COMPLETED']},payments:{some:{provider:'WOMPI_SANDBOX',status:'APPROVED'}}}},select:{id:true,orderId:true,slotId:true,serviceId:true,startsAt:true,endsAt:true,status:true,titleSnapshot:true,modalitySnapshot:true,amount:true,sellerNetAmount:true,commissionAmount:true,sellerProcessingFee:true,service:{select:{title:true,modality:true}},student:{select:{id:true,name:true,avatarKey:true,publicProgram:true,status:true}},order:{select:{status:true}}},orderBy:{startsAt:'desc'},take:100});}
