import { connection } from 'next/server';
import { handle } from '@/features/shopping/request';
import { createCase,createCaseInput,myCases } from '@/features/community/service';
export async function GET(request:Request){
  // Request-time data must not run during prerendering.
  await connection();
  return handle(request,userId=>myCases(userId));}
export function POST(request:Request){return handle(request,async userId=>createCase(userId,createCaseInput.parse(await request.json())));}
