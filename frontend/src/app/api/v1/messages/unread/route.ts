import { connection } from 'next/server';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { json } from '@/features/shopping/request';
import { unread } from '@/features/messages/service';
export async function GET(){
  // Request-time data must not run during prerendering.
  await connection();
  const user=await getCurrentUser();return json({data:{count:user?await unread(user.id):0,authenticated:!!user}});}
