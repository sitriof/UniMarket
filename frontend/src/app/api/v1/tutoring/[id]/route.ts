import {handle,idSchema} from '@/features/shopping/request';
import {toggle,addSlot,slotInput} from '@/features/tutoring/service';
import { retireTutoring } from '@/features/marketplace/services/retirement.service';
import {z} from 'zod';
type Context={params:Promise<{id:string}>};
export function PATCH(r:Request,c:Context){return handle(r,async u=>toggle(u,idSchema.parse((await c.params).id),z.object({isActive:z.boolean()}).parse(await r.json()).isActive));}
export function DELETE(r:Request,c:Context){return handle(r,async u=>retireTutoring(u,idSchema.parse((await c.params).id)));}
export function POST(r:Request,c:Context){return handle(r,async u=>addSlot(u,idSchema.parse((await c.params).id),slotInput.parse(await r.json()).startsAt));}
