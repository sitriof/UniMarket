import { z } from 'zod';
import { handle,idSchema } from '@/features/shopping/request';
import { buyerPin,verifyPin } from '@/features/delivery/pin';
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}){
 return handle(request,async userId=>{
  const id=idSchema.parse((await params).id);
  const body=z.discriminatedUnion('action',[z.object({action:z.literal('show')}),z.object({action:z.literal('verify'),pin:z.string().regex(/^\d{6}$/)})]).parse(await request.json());
  return body.action==='show'?buyerPin(userId,id):verifyPin(userId,id,body.pin);
 });
}
