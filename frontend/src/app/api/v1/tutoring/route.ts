import { connection } from 'next/server';
import {handle} from '@/features/shopping/request';
import {mine,save,serviceInput} from '@/features/tutoring/service';
export async function GET(r:Request){
  // Request-time data must not run during prerendering.
  await connection();
  return handle(r,mine);}
export function POST(r:Request){return handle(r,async u=>save(u,serviceInput.parse(await r.json())));}
