'use client';
import {discountedQuote,type CouponQuote} from '@/features/growth/coupon-constants';
import {CouponField} from '@/features/growth/CouponField';
import {commercial} from '@/config/commercial';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowRight,Clock,FileText,Package,RefreshCw,ShieldCheck} from 'lucide-react';
import {Button} from '@/components/ui/Button';
import {useToast} from '@/components/providers/FeedbackProvider';
import {formatCurrency} from '@/lib/formatters';
import {shoppingRequest,shoppingChanged,errorMessage} from '@/features/shopping/client';
import {CartGroups,CartProduct,PurchaseHeader,PurchaseSummary} from '@/features/shopping/CartLayout';
import {cartIssue} from '@/features/shopping/cart-display';
import {trackGaPrivate} from '@/features/analytics/ga4';
import type {CartData} from '@/features/shopping/types';

export function Checkout({data:initial}: {data: CartData}) {
 const router=useRouter();const toast=useToast();const [data,setData]=useState(initial);const [action,setAction]=useState<'submit'|'refresh'|null>(null);const lock=useRef(false);const reference=useRef<string|null>(null);
 const [coupon,setCoupon]=useState<CouponQuote|null>(null);const [couponBusy,setCouponBusy]=useState(false);const couponLock=useRef(false);const [couponVersion,setCouponVersion]=useState(0);
 const applied=coupon?.originalSubtotal===data.total?coupon:null;const q=applied??discountedQuote(data.total);const issue=cartIssue(data);const busy=action!==null;
 const trackedCheckout=useRef(false);
 useEffect(()=>{
  if(trackedCheckout.current||!data.canCheckout||issue)return;
  function send(){if(!trackedCheckout.current&&trackGaPrivate('begin_checkout',{currency:'COP',value:data.total,items:data.items.filter(r=>r.valid).map(r=>({item_id:r.product.id,price:r.product.price,quantity:r.quantity,item_category:r.product.type==='PHYSICAL'?'physical':'digital'}))}))trackedCheckout.current=true;}
  const timer=window.setTimeout(send,0);window.addEventListener('um:ga-consent-changed',send);
  return()=>{window.clearTimeout(timer);window.removeEventListener('um:ga-consent-changed',send);};
 },[data,issue]);
 function couponPending(value:boolean){couponLock.current=value;setCouponBusy(value);}
 async function submit(){
   if(lock.current||couponLock.current||issue||!data.canCheckout)return;
   lock.current=true;setAction('submit');
   try{reference.current??=crypto.randomUUID();const order=await shoppingRequest<{id:string}>('orders','POST',{reference:reference.current,total:q.total,couponCode:applied?.code??undefined,items:data.items.map(r=>({id:r.id,quantity:r.quantity,price:r.product.price}))});shoppingChanged();toast.success('Pedido creado. Pendiente de pago.');router.replace('/mi-cuenta/compras/'+order.id);}
   catch(e){toast.error(errorMessage(e));lock.current=false;setAction(null);}
 }
 async function refresh(){
   if(lock.current||couponLock.current)return;lock.current=true;setAction('refresh');
   try{setData(await shoppingRequest<CartData>('cart'));setCoupon(null);setCouponVersion(v=>v+1);shoppingChanged();toast.success('Resumen actualizado. Si tienes un cupón, aplícalo nuevamente.');}
   catch(e){toast.error(errorMessage(e));}finally{lock.current=false;setAction(null);}
 }
 return <div className="space-y-6"><PurchaseHeader step={2}/><div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]"><section aria-label="Resumen del pedido" className="min-w-0 space-y-4" aria-busy={busy}><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Revisa tu pedido</h2><p className="mt-1 text-sm text-muted">{data.items.length} artículos · {data.count} unidades</p></div><Button variant="outline" size="sm" disabled={busy||couponBusy} onClick={refresh}><RefreshCw className="size-4"/>{action==='refresh'?'Actualizando…':'Actualizar resumen'}</Button></div>{data.items.length?<CartGroups items={data.items} render={r=><CartProduct key={r.id} line={r}/>}/>:<div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center"><h3 className="font-bold">No tienes artículos para confirmar</h3><Link href="/mi-cuenta/compras" className="mt-3 inline-block text-sm font-semibold underline">Consultar mis pedidos</Link></div>}
 <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"><h2 className="text-lg font-bold">Entrega y acceso</h2><div className="grid gap-3 sm:grid-cols-2">{data.items.some(i=>i.product.type==='PHYSICAL')&&<div className="rounded-xl bg-background p-4"><Package className="mb-2 size-6 text-secondary"/><h3 className="font-semibold">Entrega presencial</h3><p className="mt-1 text-sm text-muted">Coordina el lugar y horario con cada vendedor mediante la mensajería de UniMarket después de confirmar el pago.</p></div>}{data.items.some(i=>i.product.type==='DIGITAL')&&<div className="rounded-xl bg-background p-4"><FileText className="mb-2 size-6 text-secondary"/><h3 className="font-semibold">Recursos digitales</h3><p className="mt-1 text-sm text-muted">Encontrarás los archivos adquiridos en Mis compras cuando el pago se confirme.</p></div>}</div><div className="flex items-start gap-3 rounded-xl bg-accent p-4"><Clock className="size-5 shrink-0"/><div><p className="font-semibold">Reserva de inventario</p><p className="mt-1 text-sm">Al crear el pedido, los productos físicos se reservan durante 30 minutos sin intento de pago. El inventario y los precios se comprueban antes de confirmar.</p></div></div></section></section>
 <PurchaseSummary subtotal={data.total} discount={q.discount} fee={q.buyerFee} total={q.total}><CouponField key={couponVersion} scope="PRODUCTS" subtotal={data.total} value={applied} onChange={setCoupon} disabled={busy||!!issue} onBusyChange={couponPending}/>{issue&&<p role="status" className="rounded-xl bg-warning-background p-3 text-sm text-warning-foreground">{issue}{data.total<commercial.minimumPurchase&&` Compra mínima: ${formatCurrency(commercial.minimumPurchase)}.`}</p>}<Button className="w-full" size="lg" disabled={busy||couponBusy||!!issue||!data.canCheckout} onClick={submit}>{action==='submit'?'Creando pedido…':'Crear pedido'}<ArrowRight className="size-4 shrink-0"/></Button><p className="flex items-start gap-2 text-xs text-muted"><ShieldCheck className="size-4 shrink-0"/>No se realiza ningún cobro al crear el pedido. Podrás continuar al pago desde su detalle.</p><Link href="/carrito" className="block text-center text-sm font-semibold hover:underline">Editar carrito</Link></PurchaseSummary></div></div>;
}
