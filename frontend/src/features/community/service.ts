import 'server-only';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { orderTransaction } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';
import { publicProductWhere } from '@/features/marketplace/services/catalog.service';
import { caseKinds,reportReasons,supportReasons } from './constants';
export const createCaseInput=z.object({kind:z.enum(caseKinds),targetId:z.string().uuid().optional(),reason:z.string().trim().max(100),description:z.string().trim().min(10).max(2000)}).strict();
export const updateCaseInput=z.object({id:z.string().uuid(),status:z.enum(['IN_REVIEW','RESOLVED','DISMISSED']),response:z.string().trim().min(5).max(2000)}).strict();
export async function createCase(authorId:string,input:z.infer<typeof createCaseInput>){
 return orderTransaction(async tx=>{
  if(!await tx.user.findFirst({where:{id:authorId,status:'ACTIVE'},select:{id:true}}))throw new ShoppingError('Cuenta no disponible.',403);
  const {kind,targetId,reason,description}=input;
  const reasons:readonly string[]=kind==='SUPPORT'?supportReasons:reportReasons;
  if(!reasons.includes(reason)||(kind==='SUPPORT'?!!targetId:!targetId))throw new ShoppingError('Datos del reporte no válidos.',400);
  const count=await tx.communityCase.count({where:{authorId,createdAt:{gte:new Date(Date.now()-86400000)}}});
  if(count>=10)throw new ShoppingError('Alcanzaste el límite diario de solicitudes.',429);
  let targetLabel:string|null=null;
  if(kind!=='SUPPORT'){
   if(!targetId)throw new ShoppingError('Falta el registro reportado.',400);
   if(kind==='PRODUCT'){
    const row=await tx.product.findFirst({where:{...publicProductWhere,id:targetId},select:{title:true,sellerId:true}});
    if(!row||row.sellerId===authorId)throw new ShoppingError('No puedes reportar esta publicación.',404);targetLabel=row.title;
   }else if(kind==='TUTORING'){
    const row=await tx.tutoringService.findFirst({where:{id:targetId,isActive:true,moderatedAt:null,deletedAt:null,tutor:{status:'ACTIVE'}},select:{title:true,tutorId:true}});
    if(!row||row.tutorId===authorId)throw new ShoppingError('No puedes reportar esta tutoría.',404);targetLabel=row.title;
   }else{
    const row=await tx.user.findFirst({where:{id:targetId,status:'ACTIVE'},select:{name:true,id:true}});
    if(!row||row.id===authorId)throw new ShoppingError('No puedes reportar este perfil.',404);targetLabel=row.name;
   }
   if(await tx.communityCase.findFirst({where:{authorId,kind,targetId,status:{in:['OPEN','IN_REVIEW']}},select:{id:true}}))throw new ShoppingError('Ya tienes un reporte abierto para este registro.',409);
  }
  return tx.communityCase.create({data:{authorId,kind,targetId:targetId??null,targetLabel,reason,description},select:{id:true,status:true}});
 });
}
export async function myCases(authorId:string){return prisma.communityCase.findMany({where:{authorId},select:{id:true,kind:true,targetLabel:true,reason:true,description:true,status:true,response:true,createdAt:true,updatedAt:true},orderBy:{createdAt:'desc'},take:100});}
export async function updateCase(actorId:string,input:z.infer<typeof updateCaseInput>){return orderTransaction(async tx=>{
 if(!await tx.user.findFirst({where:{id:actorId,status:'ACTIVE',role:'ADMIN'},select:{id:true}}))throw new ShoppingError('Acceso administrativo requerido.',403);
 const row=await tx.communityCase.findUnique({where:{id:input.id},select:{status:true}});
 if(!row||row.status==='RESOLVED'||row.status==='DISMISSED')throw new ShoppingError('La solicitud no existe o ya está cerrada.',409);
 const updated=await tx.communityCase.updateMany({where:{id:input.id,status:row.status},data:{status:input.status,response:input.response}});
 if(updated.count!==1)throw new ShoppingError('La solicitud cambió.',409);
 await tx.adminAudit.create({data:{actorId,entity:'community-case',targetId:input.id,action:input.status,reason:input.response}});
 return {id:input.id,status:input.status};
});}
