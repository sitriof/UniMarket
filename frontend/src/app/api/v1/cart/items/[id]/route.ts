import {z} from 'zod';
import {handle,idSchema,quantitySchema} from '@/features/shopping/request';
import {cart,updateCart,removeCart} from '@/features/shopping/service';
type Context={params:Promise<{id:string}>};
export function PATCH(r:Request,{params}:Context){return handle(r,async u=>{const {quantity}=z.object({quantity:quantitySchema}).parse(await r.json());await updateCart(u,idSchema.parse((await params).id),quantity);return cart(u);});}
export function DELETE(r:Request,{params}:Context){return handle(r,async u=>{await removeCart(u,idSchema.parse((await params).id));return cart(u);});}
