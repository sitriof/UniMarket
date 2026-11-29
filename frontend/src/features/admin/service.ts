import 'server-only';
import { prisma } from '@/lib/prisma';
import { orderTransaction } from '@/features/orders/reservations';
import { ShoppingError } from '@/features/shopping/service';
import { z } from 'zod';
export const moderationInput = z.object({entity:z.enum(['user','product','tutoring','product-review','tutoring-review','profile-review']),id:z.string().uuid(),blocked:z.boolean(),reason:z.string().trim().min(5).max(500)});
export const contentInput = z.object({slug:z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),title:z.string().trim().min(3).max(150),content:z.string().trim().min(1).max(30000),version:z.string().trim().min(1).max(30),isPublished:z.boolean(),reason:z.string().trim().min(5).max(500)});
async function checkAdmin(tx: import('@/generated/prisma/client').Prisma.TransactionClient, actorId:string){
 if(!await tx.user.findFirst({where:{id:actorId,role:'ADMIN',status:'ACTIVE'},select:{id:true}}))throw new ShoppingError('Acceso administrativo requerido.',403);
}
export async function moderate(actorId:string,input:z.infer<typeof moderationInput>){
 return orderTransaction(async tx=>{
  await checkAdmin(tx,actorId);
  const {entity,id,blocked,reason}=input;
  const moderatedAt=blocked?new Date():null;
  let count=0;
  if(entity==='user'){
   const target=await tx.user.findUnique({where:{id},select:{role:true,status:true}});
   if(!target)throw new ShoppingError('Usuario no encontrado.',404);
   if(id===actorId||target.role==='ADMIN')throw new ShoppingError('No se pueden suspender administradores desde el panel.',403);
   if(blocked){
    const pending=await tx.order.count({where:{status:{in:['PENDING_PAYMENT','CONFIRMED']},OR:[{buyerId:id},{items:{some:{sellerId:id}}},{bookings:{some:{service:{tutorId:id}}}}]}});
    const balance=await tx.orderItem.count({where:{sellerId:id,deliveryStatus:'DELIVERED',sellerNetAmount:{gt:0},simulatedPayoutId:null,order:{status:{in:['CONFIRMED','COMPLETED']},payments:{some:{status:'APPROVED'}}}}});
    const tutoringBalance=await tx.tutoringBooking.count({where:{service:{tutorId:id},status:'COMPLETED',sellerNetAmount:{gt:0},simulatedPayoutId:null,order:{status:{in:['CONFIRMED','COMPLETED']},payments:{some:{status:'APPROVED'}}}}});
    if(pending||balance||tutoringBalance)throw new ShoppingError('El usuario tiene pedidos abiertos o saldo pendiente. Resuelve esas obligaciones antes de suspenderlo.',409);
   }
   count=(await tx.user.updateMany({where:{id,role:'USER',status:blocked?'ACTIVE':'SUSPENDED'},data:{status:blocked?'SUSPENDED':'ACTIVE'}})).count;
   if(count&&blocked)await tx.session.deleteMany({where:{userId:id}});
  }else if(entity==='product')count=(await tx.product.updateMany({where:{id,moderatedAt:blocked?null:{not:null}},data:{moderatedAt}})).count;
  else if(entity==='tutoring')count=(await tx.tutoringService.updateMany({where:{id,moderatedAt:blocked?null:{not:null}},data:{moderatedAt}})).count;
  else if(entity==='product-review')count=(await tx.review.updateMany({where:{id,moderatedAt:blocked?null:{not:null}},data:{moderatedAt}})).count;
  else if(entity==='tutoring-review')count=(await tx.tutoringReview.updateMany({where:{id,moderatedAt:blocked?null:{not:null}},data:{moderatedAt}})).count;
  else count=(await tx.profileReview.updateMany({where:{id,moderatedAt:blocked?null:{not:null}},data:{moderatedAt}})).count;
  if(!count)throw new ShoppingError('El registro no existe o ya cambió de estado.',409);
  await tx.adminAudit.create({data:{actorId,entity,targetId:id,action:blocked?'BLOCK':'RESTORE',reason}});
  return {id,blocked};
 });
}
export async function saveContent(actorId:string,input:z.infer<typeof contentInput>){
 return orderTransaction(async tx=>{
  await checkAdmin(tx,actorId);
  const {reason,...data}=input;
  const page=await tx.contentPage.upsert({where:{slug:data.slug},create:data,update:{title:data.title,content:data.content,version:data.version,isPublished:data.isPublished},select:{id:true,slug:true}});
  await tx.adminAudit.create({data:{actorId,entity:'content',targetId:page.id,action:data.isPublished?'PUBLISH':'DRAFT',reason}});
  return page;
 });
}
export async function overview(){
 const paid={provider:'WOMPI_SANDBOX',status:'APPROVED' as const};
 const [users,activeUsers,products,tutoring,orders,open,approved,delivered,sessions,commissionProducts,commissionTutoring,payouts]=await Promise.all([
 prisma.user.count(),prisma.user.count({where:{status:'ACTIVE'}}),prisma.product.count(),prisma.tutoringService.count(),prisma.order.count(),prisma.order.count({where:{status:{in:['PENDING_PAYMENT','CONFIRMED']}}}),prisma.payment.aggregate({where:paid,_sum:{amount:true},_count:true}),
 prisma.orderItem.count({where:{deliveryStatus:'DELIVERED',order:{status:{in:['CONFIRMED','COMPLETED']},payments:{some:paid}}}}),prisma.tutoringBooking.count({where:{status:'COMPLETED',order:{status:{in:['CONFIRMED','COMPLETED']},payments:{some:paid}}}}),
 prisma.orderItem.aggregate({where:{deliveryStatus:'DELIVERED',order:{status:{in:['CONFIRMED','COMPLETED']},payments:{some:paid}}},_sum:{commissionAmount:true}}),prisma.tutoringBooking.aggregate({where:{status:'COMPLETED',order:{status:{in:['CONFIRMED','COMPLETED']},payments:{some:paid}}},_sum:{commissionAmount:true}}),prisma.simulatedPayout.aggregate({_sum:{netAmount:true},_count:true})]);
 return {users,activeUsers,products,tutoring,orders,open,approved:approved._count,volume:approved._sum.amount??0,delivered,sessions,commission:(commissionProducts._sum.commissionAmount??0)+(commissionTutoring._sum.commissionAmount??0),payouts:payouts._sum.netAmount??0,payoutCount:payouts._count};
}
