import {handle,idSchema} from '@/features/shopping/request';
import {removeFavorite,favorites} from '@/features/shopping/service';
export function DELETE(r: Request,{params}:{params:Promise<{productId:string}>}) {return handle(r,async u=>{await removeFavorite(u,idSchema.parse((await params).productId));return favorites(u);});}
