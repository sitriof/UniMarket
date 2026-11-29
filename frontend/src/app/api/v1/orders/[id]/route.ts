import { connection } from 'next/server';
import { handle, idSchema } from '@/features/shopping/request';
import { ShoppingError } from '@/features/shopping/service';
import { getOrder, cancelOrder } from '@/features/orders/service';
type Context = { params: Promise<{ id: string }> };
export async function GET(r: Request, {params}: Context) {
  // Request-time data must not run during prerendering.
  await connection();
  return handle(r, async u => { const order = await getOrder(u, idSchema.parse((await params).id)); if (!order) throw new ShoppingError('Pedido no encontrado.', 404); return order; }); }
export function DELETE(r: Request, {params}: Context) { return handle(r, async u => { await cancelOrder(u, idSchema.parse((await params).id)); return { cancelled: true }; }); }
