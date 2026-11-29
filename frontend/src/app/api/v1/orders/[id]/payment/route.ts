import { connection } from 'next/server';
import { prisma } from "@/lib/prisma";
import { ShoppingError } from "@/features/shopping/service";
import { PROVIDER } from "@/features/payments/wompi";
import { z } from 'zod';
import { handle,idSchema } from '@/features/shopping/request';
import { startPayment,refreshPayment } from '@/features/payments/service';
type Context={params:Promise<{id:string}>};
export function POST(r:Request,{params}:Context){return handle(r,async u=>startPayment(u,idSchema.parse((await params).id)));}
export function PATCH(r:Request,{params}:Context){return handle(r,async u=>{const body=z.object({transactionId:z.string().max(128).optional()}).parse(await r.json());return refreshPayment(u,idSchema.parse((await params).id),body.transactionId);});}
export async function GET(r:Request,{params}:Context){
  // Request-time data must not run during prerendering.
  await connection();
  return handle(r,async u=>{
 const id=idSchema.parse((await params).id);
 const order=await prisma.order.findFirst({where:{id,buyerId:u},select:{status:true,payments:{where:{provider:PROVIDER},orderBy:{createdAt:'desc'},take:1,select:{status:true,providerTransactionId:true}}}});
 if(!order)throw new ShoppingError('Pedido no encontrado.',404);
 return {orderStatus:order.status,paymentStatus:order.payments[0]?.status??null,transactionId:order.payments[0]?.providerTransactionId??null};
});}
