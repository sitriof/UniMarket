import {profileRating} from '@/features/profiles/service';
import 'server-only';
import { prisma } from '@/lib/prisma';
import { ShoppingError } from '@/features/shopping/service';
import { orderTransaction } from '@/features/orders/reservations';
import { z } from 'zod';
export const reviewInput = z.object({kind:z.enum(['product','tutoring']),id:z.string().uuid(),rating:z.number().int().min(1).max(5),comment:z.string().trim().max(1000).optional()});
const paid={status:{in:['CONFIRMED','COMPLETED'] as ('CONFIRMED'|'COMPLETED')[]},payments:{some:{provider:'WOMPI_SANDBOX',status:'APPROVED' as const}}};
export async function submitReview(authorId:string,input:z.infer<typeof reviewInput>){
 return orderTransaction(async tx=>{
 const data={authorId,rating:input.rating,comment:input.comment||null};
 if(input.kind==='product'){
 const item=await tx.orderItem.findFirst({where:{id:input.id,deliveryStatus:'DELIVERED',order:{...paid,buyerId:authorId}},select:{id:true,productId:true,review:{select:{id:true}}}});
 if(!item)throw new ShoppingError('Compra no disponible para valorar.',404);
 if(item.review)throw new ShoppingError('Ya valoraste esta compra.',409);
 return tx.review.create({data:{...data,orderItemId:item.id,productId:item.productId},select:{id:true}});
 }
 const b=await tx.tutoringBooking.findFirst({where:{id:input.id,studentId:authorId,status:'COMPLETED',order:{...paid,buyerId:authorId}},select:{id:true,review:{select:{id:true}}}});
 if(!b)throw new ShoppingError('Tutoría no disponible para valorar.',404);
 if(b.review)throw new ShoppingError('Ya valoraste esta tutoría.',409);
 return tx.tutoringReview.create({data:{...data,bookingId:b.id},select:{id:true}});
 }).catch(e=>{if(typeof e==='object'&&e!==null&&'code' in e&&e.code==='P2002')throw new ShoppingError('Ya registraste esta valoración.',409);throw e;});
}
export async function productRating(id:string){return prisma.review.aggregate({where:{moderatedAt:null,productId:id,orderItem:{deliveryStatus:'DELIVERED',order:paid}},_avg:{rating:true},_count:{rating:true}});}
export async function sellerRating(id:string){return profileRating(id,'SELLER');}
export async function tutorRating(id:string){return profileRating(id,'TUTOR');}
export async function tutoringRating(id:string){return prisma.tutoringReview.aggregate({where:{moderatedAt:null,booking:{serviceId:id,status:'COMPLETED',order:paid}},_avg:{rating:true},_count:{rating:true}});}
export async function productReviews(id:string){return prisma.review.findMany({where:{moderatedAt:null,productId:id,orderItem:{deliveryStatus:'DELIVERED',order:paid}},select:{id:true,rating:true,comment:true,createdAt:true},orderBy:{createdAt:'desc'},take:20});}
export async function tutoringReviews(id:string){return prisma.tutoringReview.findMany({where:{moderatedAt:null,booking:{serviceId:id,status:'COMPLETED',order:paid}},select:{id:true,rating:true,comment:true,createdAt:true},orderBy:{createdAt:'desc'},take:10});}
