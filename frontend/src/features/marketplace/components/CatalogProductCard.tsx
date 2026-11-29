import Link from 'next/link';
import Image from 'next/image';
import {ArrowRight, Download, FileText, ImageOff, MapPin, Package, Star} from 'lucide-react';
import {FavoriteButton} from '@/features/shopping/Actions';
import {Rating} from '@/features/reviews/Rating';
import {formatCurrency} from '@/lib/formatters';
import {ACADEMIC_RESOURCE_LABELS, PRODUCT_CONDITION_LABELS} from '../constants/product.constants';
import type {Product} from '../types/marketplace';
import type {CardDetails} from '../services/catalog-cards';
import type {CatalogView} from '../utils/catalog-display';

export function CatalogProductCard({product:p,details:d,category,view}:{product:Product;details:CardDetails;category:string;view:CatalogView}){
 const digital=p.type==='digital',list=view==='list',href=`/productos/${encodeURIComponent(p.slug)}`,image=p.images[0];
 const seller=d.seller;
 const initials=seller.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase();
 return <article className={'group/card grid h-full min-w-0 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition hover:border-primary-hover/60 hover:shadow-md '+(list?'sm:grid-cols-[190px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)]':'grid-rows-[auto_1fr]')}>
  <div className={'relative min-w-0 '+(digital?'bg-accent':'bg-background')}>
   <Link href={href} aria-label={`Ver ${p.title}`} className={'relative block overflow-hidden '+(list?'aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-52':'aspect-[4/3]')}>
    {image?<Image src={image.src} alt={image.alt||p.title} fill unoptimized sizes={list?'(max-width: 639px) 100vw, 230px':'(max-width: 399px) 100vw, (max-width: 1279px) 50vw, 300px'} className="object-contain p-4 transition-transform duration-300 motion-safe:group-hover/card:scale-105"/>:<div className="flex h-full min-h-32 flex-col items-center justify-center gap-2 p-4 text-muted">{digital?<FileText className="size-12 text-secondary" strokeWidth={1.5}/>:<ImageOff className="size-10"/>}<span className="text-xs font-semibold">{digital?p.fileFormat:'Sin fotografía'}</span></div>}
   </Link>
   <span className={'pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold shadow-sm '+(digital?'bg-secondary text-white':'bg-surface text-foreground')}>{digital?<FileText className="size-3.5"/>:<Package className="size-3.5"/>}{digital?'Digital':'Físico'}</span>
   <div className="absolute right-2 top-2"><FavoriteButton productId={p.id}/></div>
  </div>
  <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
   <div className="flex flex-wrap items-start justify-between gap-2"><p className="text-xs font-bold uppercase tracking-wide text-muted">{category}</p><span className="text-xs font-semibold text-success-foreground">Disponible</span></div>
   <h3 className="line-clamp-2 text-base font-bold leading-snug sm:text-lg"><Link href={href} className="hover:underline underline-offset-4">{p.title}</Link></h3>
   <div className="space-y-1"><p className="break-words text-2xl font-bold tracking-tight tabular-nums">{formatCurrency(p.price)}</p><p className="text-xs text-muted">{digital?`${ACADEMIC_RESOURCE_LABELS[p.resourceType]} · ${p.fileFormat}`:PRODUCT_CONDITION_LABELS[p.condition]}</p></div>
   <Rating average={d.productRating.average} count={d.productRating.count} label="Valoración del producto"/>
   {p.academic?.subject&&<span className="w-fit max-w-full rounded-lg bg-accent px-2 py-1 text-xs font-medium wrap-anywhere">{p.academic.subject}</span>}
   {list&&<p className="line-clamp-2 text-sm leading-relaxed text-muted">{p.description}</p>}
   <div className="mt-auto space-y-3 border-t border-border pt-3">
    <Link href={`/perfil/${seller.id}`} className="flex min-w-0 items-center gap-2 rounded-xl bg-background p-2.5 hover:bg-accent"><div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent text-xs font-bold">{seller.avatarKey?<Image src={`/api/v1/profiles/${seller.id}/avatar?v=${encodeURIComponent(seller.avatarKey)}`} alt="" fill sizes="36px" unoptimized className="object-cover"/>:initials}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{seller.name}</p><p className="flex flex-wrap items-center gap-1 text-xs text-muted">{d.sellerRating.count>0?<><Star aria-hidden className="size-3.5 fill-amber-400 text-amber-600"/><span>{(d.sellerRating.average??0).toLocaleString('es-CO',{minimumFractionDigits:1,maximumFractionDigits:1})}/5 · {d.sellerRating.count} {d.sellerRating.count===1?'opinión':'opiniones'}</span></>:<>Vendedor · Sin valoraciones</>}</p></div><ArrowRight className="size-4 shrink-0 text-muted"/></Link>
    <p className="flex items-center gap-2 text-xs text-muted">{digital?<Download className="size-4 shrink-0"/>:<MapPin className="size-4 shrink-0"/>}{digital?'Descarga después del pago':p.location}</p>
    <Link href={href} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover">Ver producto <ArrowRight className="size-4"/></Link>
   </div>
  </div>
 </article>;
}
