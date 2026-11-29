import 'server-only';
import {prisma} from '@/lib/prisma';
import {orderTransaction} from '@/features/orders/reservations';
import {ShoppingError} from '@/features/shopping/service';
import {publicProductWhere} from '@/features/marketplace/services/catalog.service';
import {mapProduct,publicProductInclude} from '@/features/marketplace/mappers/product.mapper';
import {z} from 'zod';
export const profileInput=z.object({bio:z.string().trim().max(1000),publicProgram:z.string().trim().max(120),publicFaculty:z.string().trim().max(120)});
export const profileReviewInput=z.object({orderId:z.string().uuid(),targetUserId:z.string().uuid(),role:z.enum(['SELLER','TUTOR']),rating:z.number().int().min(1).max(5),comment:z.string().trim().max(1000).optional()});
const paid={status:{in:['CONFIRMED','COMPLETED'] as ('CONFIRMED'|'COMPLETED')[]},payments:{some:{provider:'WOMPI_SANDBOX',status:'APPROVED' as const}}};
export const publicSelect={id:true,name:true,avatarKey:true,bio:true,publicProgram:true,publicFaculty:true,createdAt:true} as const;
export async function myProfile(id:string){return prisma.user.findFirst({where:{id,status:'ACTIVE'},select:publicSelect});}
export async function saveProfile(id:string,input:z.infer<typeof profileInput>){return prisma.user.update({where:{id,status:'ACTIVE'},data:{bio:input.bio||null,publicProgram:input.publicProgram||null,publicFaculty:input.publicFaculty||null},select:{id:true}});}
export async function profileRating(id:string,role:'SELLER'|'TUTOR'){return prisma.profileReview.aggregate({where:{moderatedAt:null,targetUserId:id,role,order:paid},_avg:{rating:true},_count:{rating:true}});}
export async function submitProfileReview(authorId:string,input:z.infer<typeof profileReviewInput>){return orderTransaction(async tx=>{
 const {orderId,targetUserId,role,rating,comment}=input;
 if(authorId===targetUserId)throw new ShoppingError('No puedes valorar tu propio perfil.',400);
 const order=await tx.order.findFirst({where:{id:orderId,buyerId:authorId,...paid},select:{id:true}});
 if(!order)throw new ShoppingError('Compra no disponible.',404);
 if(role==='SELLER'){
 const where={orderId,sellerId:targetUserId};
 if(!await tx.orderItem.count({where:{...where,deliveryStatus:'DELIVERED'}})||await tx.orderItem.count({where:{...where,deliveryStatus:{not:'DELIVERED'}}}))throw new ShoppingError('Todas las entregas de este vendedor deben completarse.',409);
 }else{
 const where={orderId,studentId:authorId,service:{tutorId:targetUserId}};
 if(!await tx.tutoringBooking.count({where:{...where,status:'COMPLETED'}})||await tx.tutoringBooking.count({where:{...where,status:{not:'COMPLETED'}}}))throw new ShoppingError('La tutoría debe completarse.',409);
 }
 return tx.profileReview.create({data:{authorId,targetUserId,orderId,role,rating,comment:comment||null},select:{id:true}});
 }).catch(e=>{if(typeof e==='object'&&e!==null&&'code' in e&&e.code==='P2002')throw new ShoppingError('Ya valoraste este perfil en el pedido.',409);throw e;});}
export async function publicProfile(id:string){const user=await myProfile(id);if(!user)return null;
 const [seller,tutor,sales,sessions,products,services,reviews]=await Promise.all([
 profileRating(id,'SELLER'),profileRating(id,'TUTOR'),
 prisma.orderItem.count({where:{sellerId:id,deliveryStatus:'DELIVERED',order:paid}}),
 prisma.tutoringBooking.count({where:{service:{tutorId:id},status:'COMPLETED',order:paid}}),
 prisma.product.findMany({where:{...publicProductWhere,sellerId:id},include:publicProductInclude,orderBy:{createdAt:'desc'},take:40}),
 prisma.tutoringService.findMany({where:{tutorId:id,isActive:true,moderatedAt:null,deletedAt:null,tutor:{status:'ACTIVE'}},select:{id:true,title:true,description:true,hourlyPrice:true,modality:true},orderBy:{createdAt:'desc'},take:40}),
 prisma.profileReview.findMany({where:{moderatedAt:null,targetUserId:id,order:paid},select:{id:true,role:true,rating:true,comment:true,createdAt:true},orderBy:{createdAt:'desc'},take:50})]);
 return {user,seller,tutor,sales,sessions,products:products.map(mapProduct),services,reviews};}
