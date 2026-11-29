import 'server-only';
import { commercial } from '@/config/commercial';
import { quote } from '@/features/finance/calculation';
import { expireOrders } from '@/features/orders/reservations';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@/generated/prisma/client';
import { publicProductWhere } from '@/features/marketplace/services/catalog.service';
import type { ShoppingProduct, CartData, FavoriteProduct } from './types';

export class ShoppingError extends Error {
  constructor(message: string, public readonly status = 409) { super(message); }
}
const select = {
  id: true, title: true, slug: true, price: true, type: true, status: true, stock: true, sellerId: true, moderatedAt: true, deletedAt: true,
  category: { select: { isActive: true, name: true } }, seller: { select: { status: true, name: true } },
  images: { select: { url: true }, orderBy: { position: 'asc' }, take: 1 },
  _count: { select: { files: true } },
} satisfies Prisma.ProductSelect;
type RecordProduct = Prisma.ProductGetPayload<{select: typeof select}>;
function view(p: RecordProduct): ShoppingProduct {
  const available = p.status === 'AVAILABLE' && !p.deletedAt && !p.moderatedAt && p.category.isActive && p.seller.status === 'ACTIVE' &&
    (p.type === 'PHYSICAL' ? (p.stock ?? 0) > 0 : p._count.files > 0);
  return { id: p.id, title: p.title, slug: p.slug, price: p.price, type: p.type,
    image: available ? p.images[0]?.url ?? null : null, available,
    maxQuantity: available ? (p.type === 'DIGITAL' ? 1 : Math.min(p.stock ?? 0, 1000)) : 0 };
}
export async function favorites(userId: string): Promise<FavoriteProduct[]> {
  const rows = await prisma.favorite.findMany({where: {userId}, include: {product: {select}}, orderBy: {createdAt: 'desc'}});
  return rows.map(({ product }) => {
    const item = view(product);
    return { ...item, own: product.sellerId === userId,
      category: item.available ? product.category.name : null,
      sellerName: item.available ? product.seller.name : null };
  });
}
export async function addFavorite(userId: string, productId: string) {
  if (!await prisma.product.findFirst({where: { ...publicProductWhere, id: productId }, select: {id: true}}))
    throw new ShoppingError('Producto no disponible.', 404);
  await prisma.favorite.upsert({where: {userId_productId: {userId, productId}}, create: {userId, productId}, update: {}});
}
export async function removeFavorite(userId: string, productId: string) {
  await prisma.favorite.deleteMany({where: {userId, productId}});
}
export async function cart(userId: string): Promise<CartData> {
  await expireOrders();
  const rows = await prisma.cartItem.findMany({where: {cart: {userId}}, include: {product: {select}}, orderBy: {createdAt: 'asc'}});
  const items = rows.map(r => {
    const product = view(r.product);
    return {id: r.id, quantity: r.quantity, product, seller: product.available ? {id: r.product.sellerId, name: r.product.seller.name} : null, subtotal: product.price * r.quantity,
      valid: product.available && r.product.sellerId !== userId && r.quantity >= 1 && r.quantity <= product.maxQuantity};
  });
  const total = items.reduce((sum, r) => sum + (r.valid ? r.subtotal : 0), 0);
  return {items, total, count: items.reduce((sum,r)=>sum+r.quantity,0), canCheckout: items.length > 0 && items.every(r=>r.valid) && total >= commercial.minimumPurchase && quote(total).total <= commercial.maxAmount && items.length <= 500};
}
async function serial<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  for (let attempt=0; ; attempt++) {
    try { return await prisma.$transaction(fn, {isolationLevel: 'Serializable'}); }
    catch(e) {
      const code = typeof e === 'object' && e !== null && 'code' in e ? e.code : null;
      if ((code === 'P2034' || code === 'P2002') && attempt < 3) continue;
      if (code === 'P2034' || code === 'P2002') throw new ShoppingError('El carrito cambió. Intenta nuevamente.');
      throw e;
    }
  }
}
function validate(p: RecordProduct, userId: string, quantity: number) {
  if (p.sellerId === userId) throw new ShoppingError('No puedes comprar tus propias publicaciones.');
  const item = view(p);
  if (!item.available) throw new ShoppingError('Producto no disponible.');
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > item.maxQuantity)
    throw new ShoppingError('La cantidad supera las unidades disponibles.');
}
export async function addCart(userId: string, productId: string, quantity: number, ensure = false) {
  await expireOrders();
  return serial(async tx => {
    const p = await tx.product.findUnique({where: {id: productId}, select});
    if (!p) throw new ShoppingError('Producto no encontrado.',404);
    const c = await tx.cart.upsert({where: {userId}, create: {userId}, update: {}});
    const existing = await tx.cartItem.findUnique({where: {cartId_productId: {cartId: c.id, productId}}});
    const next = p.type === 'DIGITAL' ? quantity : ensure ? Math.max(existing?.quantity ?? 0, quantity) : (existing?.quantity ?? 0)+quantity;
    validate(p,userId,next);
    await tx.cartItem.upsert({where: {cartId_productId: {cartId: c.id, productId}}, create: {cartId: c.id, productId, quantity: next}, update: {quantity: next}});
    return Math.max(0, next - (existing?.quantity ?? 0));
  });
}
export async function updateCart(userId: string, id: string, quantity: number) {
  await expireOrders();
  await serial(async tx => {
    const row = await tx.cartItem.findFirst({where: {id, cart: {userId}}, include: {product: {select}}});
    if (!row) throw new ShoppingError('Elemento no encontrado.',404);
    validate(row.product,userId,quantity);
    await tx.cartItem.update({where: {id},data:{quantity}});
  });
}
export async function removeCart(userId: string, id?: string) {
  await prisma.cartItem.deleteMany({where: {cart: {userId}, ...(id ? {id} : {})}});
}
export async function summary(userId: string) {
  const [f, c] = await Promise.all([
    prisma.favorite.findMany({where:{userId},select:{productId:true}}),
    prisma.cartItem.aggregate({where:{cart:{userId}},_sum:{quantity:true}}),
  ]);
  return {authenticated:true, favoriteIds:f.map(x=>x.productId),cartCount:c._sum.quantity ?? 0};
}
