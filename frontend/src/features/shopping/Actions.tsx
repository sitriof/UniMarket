'use client';
import {useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {Heart,ShoppingCart,Minus,Plus,ArrowRight} from 'lucide-react';
import {formatCurrency} from '@/lib/formatters';
import {purchaseQuantity,quantityLimit} from '@/features/marketplace/utils/detail-display';
import {Button} from '@/components/ui/Button';
import {useToast} from '@/components/providers/FeedbackProvider';
import {shoppingRequest,shoppingChanged,errorMessage} from './client';
import {useShopping} from './ShoppingProvider';
import type {CartData} from './types';
import {trackGaCommerce} from '@/features/analytics/ga4';
export function FavoriteButton({productId,onRemoved}:{productId:string;onRemoved?:()=>void}){
 const shopping=useShopping();const toast=useToast();const [busy,setBusy]=useState(false);const favoriteLock=useRef(false);
 const saved=onRemoved ? true : shopping?.favoriteIds.includes(productId) ?? false;
 async function toggle(){if(favoriteLock.current)return;favoriteLock.current=true;setBusy(true);try{
   if(saved){await shoppingRequest('favorites/'+encodeURIComponent(productId),'DELETE');onRemoved?.();}
   else {await shoppingRequest('favorites','POST',{productId});trackGaCommerce('add_to_wishlist',{items:[{item_id:productId,quantity:1}]});}
   shoppingChanged();toast.success(saved?'Favorito eliminado.':'Producto guardado en favoritos.');
 }catch(e){toast.error(errorMessage(e));}finally{favoriteLock.current=false;setBusy(false);}}
 return <Button variant="outline" size="icon" className="bg-surface" aria-label={saved?'Eliminar de favoritos':'Guardar en favoritos'} aria-pressed={saved} disabled={busy||(!shopping&&!onRemoved)} onClick={toggle}><Heart className={saved?'size-5 fill-error text-error':'size-5'} aria-hidden="true"/></Button>;
}
export function PurchaseActions({productId,available,own,maxQuantity,unitPrice}:{productId:string;available:boolean;own:boolean;maxQuantity:number;unitPrice?:number}){
 const [busy,setBusy]=useState(false),[quantity,setQuantity]=useState(1);const lock=useRef(false);const toast=useToast();const router=useRouter();
 const limit=quantityLimit(maxQuantity),selected=purchaseQuantity(quantity,maxQuantity),disabled=busy||!available||!limit;
 async function add(buy:boolean){if(lock.current||!available||own||!selected)return;lock.current=true;setBusy(true);try{const cart=await shoppingRequest<CartData & {addedQuantity:number}>('cart/items','POST',{productId,quantity:selected,ensure:buy});const item=cart.items.find(row=>row.product.id===productId);if(item&&cart.addedQuantity>0)trackGaCommerce('add_to_cart',{currency:'COP',items:[{item_id:productId,price:item.product.price,quantity:cart.addedQuantity,item_category:item.product.type==='PHYSICAL'?'physical':'digital'}]});shoppingChanged();toast.success('Producto agregado al carrito.');if(buy)router.push('/carrito');}catch(e){toast.error(errorMessage(e));}finally{lock.current=false;setBusy(false);}}
 const control='flex size-11 items-center justify-center rounded-lg hover:bg-accent disabled:opacity-40';
 return <div className="space-y-3" aria-busy={busy}>{own?<p className="rounded-xl bg-info-background p-4 text-sm text-info-foreground">Esta es tu publicación. Puedes administrarla desde Mis publicaciones.</p>:<>{limit>1&&<div className="flex flex-wrap items-center justify-between gap-3"><span className="text-sm font-semibold">Cantidad</span><div role="group" aria-label="Cantidad de productos" className="flex items-center gap-2 rounded-xl border border-border p-1"><button type="button" className={control} aria-label="Disminuir cantidad" disabled={disabled||selected<=1} onClick={()=>setQuantity(selected-1)}><Minus className="size-4"/></button><span aria-live="polite" className="min-w-8 text-center font-bold tabular-nums">{selected}</span><button type="button" className={control} aria-label="Aumentar cantidad" disabled={disabled||selected>=limit} onClick={()=>setQuantity(selected+1)}><Plus className="size-4"/></button></div></div>}{unitPrice!==undefined&&available&&limit>1&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background p-3 text-sm"><span className="text-muted">Subtotal de estas unidades</span><strong className="tabular-nums">{formatCurrency(selected*unitPrice)}</strong></div>}<Button size="lg" className="w-full rounded-xl" disabled={disabled} onClick={()=>add(true)}>{busy?'Procesando…':available&&limit?'Comprar ahora':'Producto no disponible'}<ArrowRight className="size-5"/></Button><Button variant="outline" size="lg" className="w-full rounded-xl" disabled={disabled} onClick={()=>add(false)}><ShoppingCart className="size-5"/>Agregar al carrito</Button><p className="text-xs leading-relaxed text-muted">Comprar ahora continúa al carrito para revisar el pedido antes de pagar.</p></>}<div className="flex items-center gap-3 rounded-xl bg-background p-2.5"><FavoriteButton productId={productId}/><span className="text-sm font-medium">Guardar en favoritos</span></div></div>;
}
