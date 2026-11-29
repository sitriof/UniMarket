import {z} from 'zod';
import {handle,idSchema,quantitySchema} from '@/features/shopping/request';
import {cart,addCart} from '@/features/shopping/service';
export function POST(r:Request){return handle(r,async u=>{const b=z.object({productId:idSchema,quantity:quantitySchema.default(1),ensure:z.boolean().default(false)}).parse(await r.json());const addedQuantity=await addCart(u,b.productId,b.quantity,b.ensure);return {...await cart(u),addedQuantity};});}
