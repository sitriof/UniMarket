import { connection } from 'next/server';
import { handle } from '@/features/shopping/request';
import { accountInfo,updateAccount } from '@/features/account/service';
export async function GET(request:Request){
  // Request-time data must not run during prerendering.
  await connection();
  return handle(request,accountInfo);}
export async function PATCH(request:Request){return handle(request,async id=>updateAccount(id,await request.json()));}
