import 'server-only';
import { prisma } from '@/lib/prisma';
import { expireOrders, orderTransaction } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';
import { z } from 'zod';
import { openTutoringBookingWhere } from '@/features/marketplace/services/retirement-rules';
import { knowledgeAreas } from './areas';
import type { Prisma } from '@/generated/prisma/client';
import { matchingModalities,pageCount,pageSize,type Filters } from './catalogue-model';
export const serviceInput = z.object({title:z.string().trim().min(5).max(150),description:z.string().trim().min(20).max(5000),knowledgeArea:z.enum(knowledgeAreas).optional(),academicProgram:z.string().trim().max(120).optional(),subjectName:z.string().trim().max(150).optional(),topics:z.array(z.string().trim().min(1).max(100)).max(15).default([]),hourlyPrice:z.number().int().min(5000).max(1000000),modality:z.enum(['VIRTUAL','PRESENCIAL','MIXTA'])});
export const slotInput = z.object({startsAt:z.string().datetime({offset:true})});
export async function catalogue(f:Filters){
 await expireOrders();
 const slotWhere:Prisma.TutoringSlotWhereInput={isActive:true,startsAt:{gt:new Date(Date.now()+30*60000)},bookings:{none:{status:{in:['PENDING_PAYMENT','CONFIRMED','COMPLETED']}}}};
 const modes=matchingModalities(f.modality);
 const search={contains:f.q,mode:'insensitive' as const};
 const where:Prisma.TutoringServiceWhereInput={
  isActive:true,moderatedAt:null,deletedAt:null,tutor:{status:'ACTIVE'},
  ...(f.servicio?{id:f.servicio}:{}),...(f.area?{knowledgeArea:f.area}:{}),
  ...(modes?{modality:{in:modes}}:{}),
  ...(f.min!==''||f.max!==''?{hourlyPrice:{gte:f.min===''?undefined:Number(f.min),lte:f.max===''?undefined:Number(f.max)}}:{}),
  ...(f.available?{slots:{some:slotWhere}}:{}),
  ...(f.q?{OR:[{title:search},{description:search},{knowledgeArea:search},{academicProgram:search},{subjectName:search},{topics:{has:f.q}},{tutor:{name:search}},{subject:{name:search}},{subject:{academicProgram:{name:search}}}]}:{})
 };
 const orderBy:Prisma.TutoringServiceOrderByWithRelationInput[]=f.sort==='price-asc'?[{hourlyPrice:'asc'},{id:'asc'}]:f.sort==='price-desc'?[{hourlyPrice:'desc'},{id:'asc'}]:f.sort==='title'?[{title:'asc'},{id:'asc'}]:[{createdAt:'desc'},{id:'desc'}];
 const total=await prisma.tutoringService.count({where});
 const page=Math.min(f.page,pageCount(total));
 const rows=await prisma.tutoringService.findMany({where,select:{id:true,title:true,description:true,knowledgeArea:true,academicProgram:true,subjectName:true,topics:true,hourlyPrice:true,modality:true,tutor:{select:{id:true,name:true,avatarKey:true,publicProgram:true}},subject:{select:{name:true,academicProgram:{select:{name:true}}}},slots:{where:slotWhere,orderBy:{startsAt:'asc'},take:10,select:{id:true,startsAt:true,endsAt:true}}},orderBy,skip:(page-1)*pageSize,take:pageSize});
 return {rows,total,page};
}
export async function mine(tutorId:string){await expireOrders();return prisma.tutoringService.findMany({where:{tutorId,deletedAt:null},include:{_count:{select:{bookings:{where:openTutoringBookingWhere}}},subject:{select:{name:true}},slots:{where:{isActive:true,startsAt:{gt:new Date()}},orderBy:{startsAt:'asc'},take:100,include:{bookings:{where:{status:{in:['PENDING_PAYMENT','CONFIRMED','COMPLETED']}},select:{id:true}}}}},orderBy:{createdAt:'desc'}});}
export async function save(tutorId:string,input:z.infer<typeof serviceInput>){return prisma.tutoringService.create({data:{...input,tutorId},select:{id:true}});}
export async function toggle(tutorId:string,id:string,isActive:boolean){const result=await prisma.tutoringService.updateMany({where:{id,tutorId,deletedAt:null},data:{isActive}});if(!result.count)throw new ShoppingError('Tutoría no disponible.',404);return {isActive};}
export async function addSlot(tutorId:string,serviceId:string,value:string){const startsAt=new Date(value);const endsAt=new Date(startsAt.getTime()+3600000);return orderTransaction(async tx=>{const now=Date.now();if(!Number.isFinite(startsAt.getTime())||startsAt.getTime()<now+3600000||startsAt.getTime()>now+90*86400000)throw new ShoppingError('Selecciona un horario entre una hora y 90 días en el futuro.');if(!await tx.tutoringService.findFirst({where:{id:serviceId,tutorId,isActive:true,moderatedAt:null,deletedAt:null}}))throw new ShoppingError('Tutoría no disponible.',404);if(await tx.tutoringSlot.findFirst({where:{isActive:true,service:{tutorId},startsAt:{lt:endsAt},endsAt:{gt:startsAt}}}))throw new ShoppingError('Ya tienes una franja que coincide con ese horario.',409);return tx.tutoringSlot.create({data:{serviceId,startsAt,endsAt},select:{id:true}});});}
export async function removeSlot(tutorId:string,id:string){return orderTransaction(async tx=>{const result=await tx.tutoringSlot.updateMany({where:{id,service:{tutorId,deletedAt:null},isActive:true,startsAt:{gt:new Date()},bookings:{none:{status:{in:['PENDING_PAYMENT','CONFIRMED','COMPLETED']}}}},data:{isActive:false}});if(!result.count)throw new ShoppingError('Horario no disponible.',404);return {removed:true};});}
