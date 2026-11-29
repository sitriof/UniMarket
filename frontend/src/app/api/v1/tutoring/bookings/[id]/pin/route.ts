import {z} from 'zod';
import {handle,idSchema} from '@/features/shopping/request';
import {studentPin,verifySessionPin} from '@/features/tutoring/pin';
const schema=z.discriminatedUnion('action',[z.object({action:z.literal('show')}),z.object({action:z.literal('verify'),pin:z.string().regex(/^\d{6}$/)})]);
export function POST(request:Request,{params}:{params:Promise<{id:string}>}){return handle(request,async userId=>{const id=idSchema.parse((await params).id),d=schema.parse(await request.json());return d.action==='show'?studentPin(userId,id):verifySessionPin(userId,id,d.pin);});}
