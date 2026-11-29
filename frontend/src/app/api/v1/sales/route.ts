import { connection } from 'next/server';
import { handle } from '@/features/shopping/request';
import { listSales } from '@/features/orders/service';
export async function GET(r: Request) {
  // Request-time data must not run during prerendering.
  await connection();
  return handle(r, listSales); }
