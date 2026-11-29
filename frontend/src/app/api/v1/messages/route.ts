import { connection } from 'next/server';
import { handle } from '@/features/shopping/request';
import { inbox } from '@/features/messages/service';
export async function GET(request:Request){
  // Request-time data must not run during prerendering.
  await connection();
  return handle(request,inbox);}
