import { connection } from 'next/server';
import { z } from 'zod';
import { handle,idSchema } from '@/features/shopping/request';
import { thread,send,markRead } from '@/features/messages/service';
type Context={params:Promise<{orderId:string;sellerId:string}>};
export async function GET(request:Request,{params}:Context){
  // Request-time data must not run during prerendering.
  await connection();
  return handle(request,async userId=>{const p=await params;const before=new URL(request.url).searchParams.get('before');return thread(userId,idSchema.parse(p.orderId),idSchema.parse(p.sellerId),before?idSchema.parse(before):undefined);});}
export async function POST(request:Request,{params}:Context){return handle(request,async userId=>{const p=await params;const orderId=idSchema.parse(p.orderId),sellerId=idSchema.parse(p.sellerId);const body=z.discriminatedUnion('action',[z.object({action:z.literal('send'),content:z.string().trim().min(1).max(2000)}),z.object({action:z.literal('read'),ids:z.array(idSchema).max(50)})]).parse(await request.json());return body.action==='send'?send(userId,orderId,sellerId,body.content):markRead(userId,orderId,sellerId,body.ids);});}
