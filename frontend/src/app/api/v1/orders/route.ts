import { connection } from 'next/server';
import { handle } from '@/features/shopping/request';
import { createOrder, listOrders } from '@/features/orders/service';
import { checkoutSchema } from '@/features/orders/schema';
export async function GET(r: Request) {
  // Request-time data must not run during prerendering.
  await connection();
  return handle(r, listOrders); }
export function POST(r: Request) { return handle(r, async u => createOrder(u, checkoutSchema.parse(await r.json()))); }
