// Presentation helpers only. Inventory, prices and order creation are validated on the server.
export function galleryIndex(index: number, count: number, delta = 0): number {
  if (!Number.isInteger(count) || count <= 0) return 0;
  const current = Number.isInteger(index) && index >= 0 && index < count ? index : 0;
  return ((current + delta) % count + count) % count;
}
export function quantityLimit(stock: number): number {
  return Number.isFinite(stock) ? Math.max(0, Math.min(1000, Math.trunc(stock))) : 0;
}
export function purchaseQuantity(quantity: number, stock: number): number {
  const limit = quantityLimit(stock);
  if (!limit) return 0;
  return Math.min(limit, Math.max(1, Number.isFinite(quantity) ? Math.trunc(quantity) : 1));
}
