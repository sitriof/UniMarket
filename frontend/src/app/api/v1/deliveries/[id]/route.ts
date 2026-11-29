import { z } from 'zod';
import { handle,idSchema } from '@/features/shopping/request';
import { advance } from '@/features/delivery/service';
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}){
 return handle(request,async userId=>advance(userId,idSchema.parse((await params).id),z.object({action:z.enum(['coordinate','ready'])}).parse(await request.json()).action));
}
