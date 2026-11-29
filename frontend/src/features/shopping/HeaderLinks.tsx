'use client';
import Link from 'next/link';
import {Heart,ShoppingCart} from 'lucide-react';
import {useShopping} from './ShoppingProvider';
export function ShoppingLink({kind}:{kind:'favorites'|'cart'}){
 const data=useShopping();const favorite=kind==='favorites';const count=favorite?data?.favoriteIds.length:data?.cartCount;const Icon=favorite?Heart:ShoppingCart;
 return <Link href={favorite?'/favoritos':'/carrito'} aria-label={`${favorite?'Mis favoritos':'Carrito de compras'} (${count??0})`} className={`relative flex size-11 items-center justify-center rounded-lg hover:bg-secondary-hover ${favorite?'':'text-primary'}`}><Icon className="size-5" aria-hidden="true"/>{!!count&&<span className="absolute right-0 top-0 rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">{count>99?'99+':count}</span>}</Link>;
}
