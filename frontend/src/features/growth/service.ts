import 'server-only';
import {prisma} from '@/lib/prisma';
import {orderTransaction} from '@/features/orders/reservations';
import {ShoppingError} from '@/features/shopping/service';
import {z} from 'zod';
const date=z.iso.date();
export const promotionInput=z.object({id:z.string().uuid().optional(),title:z.string().trim().min(3).max(120),description:z.string().trim().min(10).max(1000),conditions:z.string().trim().min(10).max(2000),destination:z.enum(['PRODUCTS','TUTORING']),start:date,end:date,isPublished:z.boolean(),reason:z.string().trim().min(5).max(500)}).refine(p=>p.start<=p.end,'La fecha final debe ser igual o posterior a la inicial.');
export async function savePromotion(actorId:string,input:z.infer<typeof promotionInput>){
 const {id,start,end,reason,...rest}=input;
 const startsAt=new Date(`${start}T05:00:00.000Z`),endsAt=new Date(`${end}T05:00:00.000Z`);endsAt.setUTCDate(endsAt.getUTCDate()+1);
 return orderTransaction(async tx=>{
  if(!await tx.user.findFirst({where:{id:actorId,status:'ACTIVE',role:'ADMIN'},select:{id:true}}))throw new ShoppingError('Acceso administrativo requerido.',403);
  const data={...rest,startsAt,endsAt};
  if(id&&!await tx.promotion.findUnique({where:{id},select:{id:true}}))throw new ShoppingError('Promoción no encontrada.',404);
  const p=id?await tx.promotion.update({where:{id},data,select:{id:true}}):await tx.promotion.create({data,select:{id:true}});
  await tx.adminAudit.create({data:{actorId,entity:'promotion',targetId:p.id,action:rest.isPublished?'PUBLISH':'DRAFT',reason}});
  return p;
 });
}
export async function activePromotions(take=100){const now=new Date();return prisma.promotion.findMany({where:{isPublished:true,startsAt:{lte:now},endsAt:{gt:now}},orderBy:{startsAt:'desc'},take});}
export async function referralStats(id:string){const where={referredById:id,role:'USER' as const,status:'ACTIVE' as const};
 const [registered,buyers]=await Promise.all([prisma.user.count({where}),prisma.user.count({where:{...where,orders:{some:{status:{in:['CONFIRMED','COMPLETED']},payments:{some:{provider:'WOMPI_SANDBOX',status:'APPROVED'}}}}}})]);return {registered,buyers};}
