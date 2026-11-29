import { connection } from 'next/server';
import {handle} from '@/features/shopping/request';
import {cart,removeCart} from '@/features/shopping/service';
export async function GET(r:Request){
  // Request-time data must not run during prerendering.
  await connection();
  return handle(r,cart);}
export function DELETE(r:Request){return handle(r,async u=>{await removeCart(u);return cart(u);});}
