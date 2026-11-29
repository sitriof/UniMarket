export interface ShoppingProduct {
  id: string; title: string; slug: string; price: number; type: 'PHYSICAL' | 'DIGITAL';
  image: string | null; available: boolean; maxQuantity: number;
}
export interface FavoriteProduct extends ShoppingProduct {
  own: boolean;
  category: string | null;
  sellerName: string | null;
}
export interface CartLine { id: string; quantity: number; product: ShoppingProduct; seller: { id: string; name: string } | null; subtotal: number; valid: boolean; }
export interface CartData { items: CartLine[]; total: number; count: number; canCheckout: boolean; }
export interface ShoppingSummary { authenticated: boolean; favoriteIds: string[]; cartCount: number; }
