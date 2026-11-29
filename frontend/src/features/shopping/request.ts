import 'server-only';
import { z } from 'zod';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { isSameOrigin } from '@/features/auth/services/request.service';
import { ShoppingError } from './service';
export const idSchema = z.string().uuid();
export const quantitySchema = z.number().int().min(1).max(1000);
export function json(data: unknown, status = 200) {
  return Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
}
export async function handle(request: Request, action: (userId: string)=>Promise<unknown>) {
  try {
    if (request.method !== 'GET' && !isSameOrigin(request)) return json({message:'Origen no autorizado.'},403);
    const user = await getCurrentUser();
    if (!user) return json({message:'Debes iniciar sesión.'},401);
    return json({data:await action(user.id)});
  } catch(e) {
    if (e instanceof ShoppingError) return json({message:e.message},e.status);
    if (e instanceof z.ZodError || e instanceof SyntaxError) return json({message:'Datos no válidos.'},400);
    console.error('Shopping:',e); return json({message:'No se pudo completar la operación.'},500);
  }
}
