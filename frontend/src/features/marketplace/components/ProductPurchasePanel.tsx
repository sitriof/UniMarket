import { Download, FileText, MapPin, Package, ShieldCheck, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { PurchaseActions } from '@/features/shopping/Actions';
import { Rating } from '@/features/reviews/Rating';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { siteConfig } from '@/config/site';
import { formatCurrency } from '@/lib/formatters';
import { ACADEMIC_RESOURCE_LABELS, PRODUCT_CONDITION_LABELS, PRODUCT_STATUS_CONFIG } from '../constants/product.constants';
import type { Category, Product } from '../types/marketplace';

interface ProductPurchasePanelProps {
  readonly product:Product;
  readonly category?:Category;
  readonly sellerId:string;
  readonly rating:{average:number|null;count:number};
}
export async function ProductPurchasePanel({product,category,sellerId,rating}:ProductPurchasePanelProps){
  const user=await getCurrentUser();
  const status=PRODUCT_STATUS_CONFIG[product.status];
  const digital=product.type==='digital';
  const available=product.status==='available'&&(product.type==='digital'||product.stock>0);
  return <section aria-labelledby="product-title" className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
    <div className="relative overflow-hidden bg-secondary p-5 text-white sm:p-7"><div aria-hidden className="pointer-events-none absolute -right-20 -top-28 size-64 rounded-full border-[28px] border-primary/20"/><div className="relative space-y-3"><p className="text-xs font-bold uppercase tracking-widest text-primary">{category?.name??'Otros'}</p><h1 id="product-title" className="wrap-anywhere text-2xl font-bold leading-tight sm:text-3xl">{product.title}</h1><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span><span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">{digital?<FileText className="size-4"/>:<Package className="size-4"/>}{digital?'Recurso digital':'Producto físico'}</span></div></div></div>
    <div className="space-y-5 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3"><Rating average={rating.average} count={rating.count} label="Valoración del producto"/><a href="#opiniones" className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4 hover:text-muted">Ver opiniones <ArrowRight className="size-3.5"/></a></div>
      <div className="rounded-2xl border border-primary/30 bg-accent/65 p-4 sm:p-5"><p className="text-xs font-semibold text-muted">Precio por unidad · COP</p><p className="mt-1 wrap-anywhere text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">{formatCurrency(product.price)}</p><p className="mt-2 text-xs text-muted">El procesamiento y los descuentos se calculan al confirmar tu compra.</p></div>
      {product.type==='physical'?<div className="space-y-3"><div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-background p-3"><p className="text-xs text-muted">Condición</p><p className="mt-1 text-sm font-semibold">{PRODUCT_CONDITION_LABELS[product.condition]}</p></div><div className="rounded-xl bg-background p-3"><p className="text-xs text-muted">Inventario</p><p className="mt-1 text-sm font-semibold">{product.stock} {product.stock===1?'unidad':'unidades'}</p></div></div><div className="flex items-start gap-3 rounded-xl border border-border p-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent"><MapPin className="size-5"/></div><div className="min-w-0 space-y-1"><p className="font-bold">Entrega presencial</p><p className="wrap-anywhere text-sm">{product.location}</p><p className="text-xs text-muted">{siteConfig.university.name} · {siteConfig.location.city}, {siteConfig.location.country}</p><p className="text-xs leading-relaxed text-muted">Coordina el punto y horario con el vendedor después de confirmar la compra.</p></div></div></div>:<div className="space-y-3"><div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-background p-3"><p className="text-xs text-muted">Tipo de recurso</p><p className="mt-1 text-sm font-semibold">{ACADEMIC_RESOURCE_LABELS[product.resourceType]}</p></div><div className="rounded-xl bg-background p-3"><p className="text-xs text-muted">Formato</p><p className="mt-1 text-sm font-semibold">{product.fileFormat} · {product.language}</p></div></div>{product.academic?.subject&&<p className="text-sm font-semibold wrap-anywhere">{product.academic.subject}</p>}{!!product.academic?.programs?.length&&<p className="text-xs text-muted wrap-anywhere">{product.academic.programs.join(', ')}</p>}<div className="flex items-start gap-3 rounded-xl border border-border p-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent"><Download className="size-5"/></div><div className="min-w-0 space-y-1"><p className="font-bold">Descarga digital</p><p className="text-xs leading-relaxed text-muted">Accede al contenido desde Mis compras después de confirmar el pago, sin coordinar una entrega presencial.</p></div></div></div>}
      <PurchaseActions key={product.id} productId={product.id} available={available} own={!!user&&sellerId===user.id} maxQuantity={product.type==='physical'?product.stock:1} unitPrice={product.price}/>
      <div className="flex items-start gap-3 border-t border-border pt-4"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-success-foreground"/><div><p className="text-sm font-semibold">Pagos mediante Wompi Sandbox</p><p className="mt-1 text-xs text-muted">Entorno académico de pruebas. <Link href="/informacion/pagos-entregas" className="font-semibold underline underline-offset-2">Condiciones de pagos y entregas</Link>.</p></div></div>
    </div>
  </section>;
}
