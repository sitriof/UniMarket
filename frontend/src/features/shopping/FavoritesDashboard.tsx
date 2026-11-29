'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle, ChevronLeft, ChevronRight, FileText, Heart, ImageOff, Package, RefreshCw, Search, ShoppingCart, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/providers/FeedbackProvider';
import { formatCurrency } from '@/lib/formatters';
import { shoppingRequest, shoppingChanged, errorMessage } from './client';
import { filterFavorites, favoriteCounts, FAVORITE_PAGE_SIZE, type FavoriteAvailability, type FavoriteKind, type FavoriteSort } from './favorite-display';
import type { FavoriteProduct, CartData } from './types';

const availabilityOptions: { value: FavoriteAvailability; label: string }[] = [
  {value:'ALL',label:'Todos'}, {value:'AVAILABLE',label:'Disponibles'}, {value:'UNAVAILABLE',label:'No disponibles'},
];
const controlClass = 'min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:border-primary-hover';

function ProductPhoto({item}: {item: FavoriteProduct}) {
  const [failed,setFailed] = useState(false);
  const Icon = item.type === 'DIGITAL' ? FileText : item.image ? ImageOff : Package;
  return item.image && item.available && !failed ? <Image src={item.image} alt={item.title} fill unoptimized sizes="(max-width: 639px) 90vw, (max-width: 1023px) 45vw, (max-width: 1279px) 30vw, 23vw" className="object-contain p-5 transition-transform duration-300 group-hover:scale-[1.03]" onError={()=>setFailed(true)}/> : <div className="flex h-full flex-col items-center justify-center gap-2 text-muted"><Icon className="size-12" strokeWidth={1.4}/><span className="text-xs">{item.available ? 'Sin fotografía' : 'No disponible'}</span></div>;
}

function FavoriteCard({item, busy, action, remove, add}: {item:FavoriteProduct;busy:boolean;action:string|null;remove:()=>void;add:()=>void}) {
  const href = '/productos/'+encodeURIComponent(item.slug);
  const photo = <ProductPhoto key={item.image ?? 'none'} item={item}/>;
  return <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-md">
    <div className="relative aspect-[4/3] overflow-hidden bg-background">
      {item.available ? <Link href={href} aria-label={`Ver ${item.title}`} className="absolute inset-0">{photo}</Link> : <div className="absolute inset-0">{photo}</div>}
      <span className={'pointer-events-none absolute left-3 top-3 max-w-[calc(100%-4.5rem)] rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm '+(item.available?'bg-success-background text-success-foreground':'bg-white text-muted')}>{item.available?'Disponible':'No disponible'}</span>
      <button type="button" title="Retirar de favoritos" aria-label={`Retirar ${item.title} de favoritos`} disabled={busy} onClick={remove} className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full border border-border bg-white text-error shadow-sm transition hover:bg-error-background disabled:opacity-60"><Heart className="size-5 fill-current"/></button>
    </div>
    <div className="flex flex-1 flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted">{item.type==='DIGITAL'?<FileText className="size-4"/>:<Package className="size-4"/>}{item.type==='DIGITAL'?'Recurso digital':'Producto físico'}{item.category&&<span className="wrap-anywhere">· {item.category}</span>}</div>
      <h2 className="wrap-anywhere text-base font-bold">{item.available?<Link href={href} className="hover:underline">{item.title}</Link>:item.title}</h2>
      {item.sellerName&&<p className="wrap-anywhere text-xs text-muted">Publicado por {item.sellerName}</p>}
      <p className="text-2xl font-bold tabular-nums">{formatCurrency(item.price)} <span className="text-xs font-normal text-muted">COP</span></p>
      <p className="text-xs text-muted">{!item.available?'La publicación no se encuentra disponible.':item.type==='DIGITAL'?'Entrega digital tras el pago':`${item.maxQuantity} ${item.maxQuantity===1?'unidad disponible':'unidades disponibles'}`}</p>
      <div className="mt-auto space-y-2 border-t border-border pt-3">
        {item.own?<p className="rounded-lg bg-background p-2 text-center text-sm font-medium text-muted">Tu publicación</p>:<Button className="w-full" disabled={busy||!item.available} onClick={add}><ShoppingCart className="size-4 shrink-0"/>{action===`add:${item.id}`?'Añadiendo…':'Añadir al carrito'}</Button>}
        {item.available&&<Link href={href} className="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-accent">Ver producto <ArrowRight className="size-4"/></Link>}
        {!item.available&&<Button variant="outline" className="w-full" disabled={busy} onClick={remove}>{action===`remove:${item.id}`?'Retirando…':'Retirar de favoritos'}</Button>}
      </div>
    </div>
  </article>;
}

export function FavoritesDashboard({initial}: {initial: FavoriteProduct[]}) {
  const [items,setItems] = useState(initial);
  const [query,setQuery] = useState('');
  const [availability,setAvailability] = useState<FavoriteAvailability>('ALL');
  const [kind,setKind] = useState<FavoriteKind>('ALL');
  const [category,setCategory] = useState('');
  const [sort,setSort] = useState<FavoriteSort>('RECENT');
  const [page,setPage] = useState(1);
  const [action,setAction] = useState<string|null>(null);
  const lock = useRef(false);
  const toast = useToast();
  const counts = favoriteCounts(items);
  const categories = [...new Set(items.flatMap(item=>item.category?[item.category]:[]))].sort((a,b)=>a.localeCompare(b,'es-CO'));
  const filtered = filterFavorites(items,query,availability,kind,category,sort);
  const pages = Math.max(1, Math.ceil(filtered.length/FAVORITE_PAGE_SIZE));
  const current = Math.min(page,pages);
  const visible = filtered.slice((current-1)*FAVORITE_PAGE_SIZE,current*FAVORITE_PAGE_SIZE);
  const activeFilters = !!query || availability!=='ALL' || kind!=='ALL' || !!category || sort!=='RECENT';

  function replace(next:FavoriteProduct[]) {
    setItems(next);
    setCategory(value=>value && !next.some(item=>item.category===value)?'':value);
    setPage(p=>Math.min(p,Math.max(1,Math.ceil(next.length/FAVORITE_PAGE_SIZE))));
  }
  function clear() {setQuery('');setAvailability('ALL');setKind('ALL');setCategory('');setSort('RECENT');setPage(1);}
  async function perform(key:string,run:()=>Promise<void>) {
    if(lock.current)return;
    lock.current=true;setAction(key);
    try {await run();} catch(error) {toast.error(errorMessage(error));}
    finally {lock.current=false;setAction(null);}
  }
  function remove(id:string) {return perform('remove:'+id,async()=>{
    replace(await shoppingRequest<FavoriteProduct[]>('favorites/'+encodeURIComponent(id),'DELETE'));
    shoppingChanged();toast.success('Favorito eliminado.');
  });}
  function add(id:string) {return perform('add:'+id,async()=>{
    try {await shoppingRequest<CartData>('cart/items','POST',{productId:id,quantity:1,ensure:true});}
    catch(error) {try {replace(await shoppingRequest<FavoriteProduct[]>('favorites'));} catch {/* Keep the last confirmed collection. */} throw error;}
    shoppingChanged();toast.success('El producto está en tu carrito.');
  });}
  function refresh(){return perform('refresh',async()=>{replace(await shoppingRequest<FavoriteProduct[]>('favorites'));shoppingChanged();toast.success('Favoritos actualizados.');});}

  return <div className="space-y-6">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[{label:'Guardados',value:counts.total,Icon:Heart},{label:'Disponibles',value:counts.available,Icon:CheckCircle},{label:'Recursos digitales',value:counts.digital,Icon:FileText},{label:'No disponibles',value:counts.unavailable,Icon:Package}].map(({label,value,Icon})=><div key={label} className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5"><div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-accent"><Icon className="size-5"/></div><p className="text-sm font-medium text-muted">{label}</p><p className="mt-1 text-2xl font-bold tabular-nums">{value}</p></div>)}
    </div>
    <section className="space-y-4" aria-label="Colección de favoritos">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Productos guardados</h2><p className="mt-1 text-sm text-muted">Organiza tu colección y consulta su disponibilidad.</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={!!action} onClick={refresh}><RefreshCw className={'size-4 '+(action==='refresh'?'motion-safe:animate-spin':'')}/>{action==='refresh'?'Actualizando…':'Actualizar'}</Button><Link href="/carrito" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-secondary px-4 text-sm font-semibold text-white hover:bg-secondary-hover"><ShoppingCart className="size-4"/> Ver carrito</Link></div></div>
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center gap-2" aria-label="Disponibilidad">{availabilityOptions.map(option=><button key={option.value} type="button" aria-pressed={availability===option.value} onClick={()=>{setAvailability(option.value);setPage(1);}} className={'min-h-10 rounded-lg px-3 py-2 text-sm font-semibold transition '+(availability===option.value?'bg-primary text-primary-foreground':'bg-background text-muted hover:bg-accent hover:text-foreground')}>{option.label} <span className="ml-1 tabular-nums">{option.value==='ALL'?counts.total:option.value==='AVAILABLE'?counts.available:counts.unavailable}</span></button>)}</div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-xs font-semibold text-muted">Buscar<span className="relative block"><Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted"/><input className={controlClass+' pl-9'} value={query} maxLength={120} onChange={e=>{setQuery(e.target.value);setPage(1);}} placeholder="Producto o vendedor"/></span></label>
          <label className="space-y-1 text-xs font-semibold text-muted">Tipo de producto<select className={controlClass} value={kind} onChange={e=>{setKind(e.target.value as FavoriteKind);setPage(1);}}><option value="ALL">Todos los tipos</option><option value="PHYSICAL">Producto físico</option><option value="DIGITAL">Recurso digital</option></select></label>
          <label className="space-y-1 text-xs font-semibold text-muted">Categoría<select className={controlClass} value={category} onChange={e=>{setCategory(e.target.value);setPage(1);}}><option value="">Todas las categorías</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
          <label className="space-y-1 text-xs font-semibold text-muted">Ordenar por<select className={controlClass} value={sort} onChange={e=>{setSort(e.target.value as FavoriteSort);setPage(1);}}><option value="RECENT">Guardados recientes</option><option value="PRICE_ASC">Menor precio</option><option value="PRICE_DESC">Mayor precio</option><option value="NAME">Nombre A-Z</option></select></label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm text-muted">{filtered.length} {filtered.length===1?'producto encontrado':'productos encontrados'}</p>{activeFilters&&<button type="button" onClick={clear} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold hover:bg-accent"><X className="size-4"/> Limpiar filtros</button>}</div>
      </div>
      {visible.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{visible.map(item=><FavoriteCard key={item.id} item={item} busy={!!action} action={action} remove={()=>void remove(item.id)} add={()=>void add(item.id)}/>)}</div>:<div className="rounded-2xl border border-dashed border-border bg-surface px-5 py-14 text-center"><div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-accent">{items.length?<Search className="size-8"/>:<Heart className="size-8"/>}</div><h3 className="text-xl font-bold">{items.length?'No encontramos productos':'Tu colección comienza aquí'}</h3><p className="mx-auto mt-2 max-w-md text-sm text-muted">{items.length?'Prueba con otros filtros para encontrar tus productos guardados.':'Guarda los productos que más te interesen y vuelve a ellos cuando quieras.'}</p>{items.length?<Button className="mt-5" onClick={clear}>Limpiar filtros</Button>:<Link href="/productos" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Explorar productos <ArrowRight className="size-4"/></Link>}</div>}
      {pages>1&&<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3"><p className="text-sm text-muted">Página {current} de {pages}</p><div className="flex gap-2"><Button variant="outline" size="sm" disabled={current===1} onClick={()=>setPage(current-1)}><ChevronLeft className="size-4"/>Anterior</Button><Button variant="outline" size="sm" disabled={current===pages} onClick={()=>setPage(current+1)}>Siguiente<ChevronRight className="size-4"/></Button></div></div>}
    </section>
  </div>;
}
