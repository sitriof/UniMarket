import { connection } from 'next/server';
import {getCurrentUser} from '@/features/auth/services/session.service';
import {summary} from '@/features/shopping/service';
import {json} from '@/features/shopping/request';
export async function GET(){
  // Request-time data must not run during prerendering.
  await connection();
  try {const u=await getCurrentUser();return json({data:u?await summary(u.id):{authenticated:false,favoriteIds:[],cartCount:0}});}catch(e){console.error(e);return json({message:'No se pudo consultar la cuenta.'},500);}}
