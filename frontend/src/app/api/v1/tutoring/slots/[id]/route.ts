import {handle,idSchema} from '@/features/shopping/request';
import {removeSlot} from '@/features/tutoring/service';
export function DELETE(r:Request,c:{params:Promise<{id:string}>}){return handle(r,async u=>removeSlot(u,idSchema.parse((await c.params).id)));}
