import { connection } from 'next/server';
import {prisma} from '@/lib/prisma';
import {readStorageFile} from '@/lib/storage';
import {z} from 'zod';
export async function GET(_r:Request,{params}:{params:Promise<{id:string}>}){
  // Request-time data must not run during prerendering.
  await connection();
  const {id}=await params;const missing=()=>new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});if(!z.string().uuid().safeParse(id).success)return missing();const user=await prisma.user.findFirst({where:{id,status:'ACTIVE'},select:{avatarKey:true}});if(!user?.avatarKey)return missing();try{const bytes=await readStorageFile('avatars',user.avatarKey);return new Response(new Uint8Array(bytes),{headers:{'Content-Type':'image/webp','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}});}catch{return missing();}}
