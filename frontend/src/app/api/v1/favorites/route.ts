import { connection } from 'next/server';
import {z} from 'zod';
import {handle,idSchema} from '@/features/shopping/request';
import {favorites,addFavorite} from '@/features/shopping/service';
export async function GET(r: Request) {
  // Request-time data must not run during prerendering.
  await connection();
  return handle(r, favorites);}
export function POST(r: Request) {return handle(r,async u=>{const {productId}=z.object({productId:idSchema}).parse(await r.json()); await addFavorite(u,productId); return favorites(u);});}
