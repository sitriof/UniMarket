import type { CartData, CartLine } from './types';
import { commercial } from '../../config/commercial';
import { quote } from '../finance/calculation';

export function groupCart(items: CartLine[]) {
  const groups = new Map<string, { id: string; name: string; publicProfile: boolean; items: CartLine[] }>();
  for (const item of items) {
    const key = item.seller?.id ?? 'unavailable';
    let group = groups.get(key);
    if (!group) {
      group = { id: key, name: item.seller?.name ?? 'Publicaciones no disponibles', publicProfile: !!item.seller, items: [] };
      groups.set(key, group);
    }
    group.items.push(item);
  }
  return [...groups.values()];
}
export function cartIssue(data: CartData): string | null {
  if (!data.items.length) return 'Tu carrito está vacío.';
  if (data.items.some(item => !item.valid)) return 'Revisa los productos no disponibles o las cantidades antes de continuar.';
  if (data.total < commercial.minimumPurchase) return 'El subtotal no alcanza el mínimo de compra.';
  if (data.items.length > 500 || quote(data.total).total > commercial.maxAmount) return 'El pedido supera el límite permitido. Retira algunos productos.';
  return data.canCheckout ? null : 'Revisa el carrito antes de continuar.';
}
export function cartCounts(data: CartData) {
  return { units: data.count, physical: data.items.filter(i => i.product.type === 'PHYSICAL').reduce((sum,i)=>sum+i.quantity,0), digital: data.items.filter(i => i.product.type === 'DIGITAL').reduce((sum,i)=>sum+i.quantity,0) };
}
