'use client';
import {useState,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {Button} from '@/components/ui/Button';
import {useConfirm,useToast} from '@/components/providers/FeedbackProvider';
import {shoppingRequest,errorMessage} from '@/features/shopping/client';
import {discountedQuote,type CouponQuote} from '@/features/growth/coupon-constants';
import {CouponField} from '@/features/growth/CouponField';
import {formatCurrency} from '@/lib/formatters';
import {trackGaCommerce} from '@/features/analytics/ga4';
export function ReserveButton({slotId,price,mode}:{slotId:string;price:number;mode:string}){
 const [modality,setModality]=useState<'VIRTUAL'|'PRESENCIAL'>(mode==='PRESENCIAL'?'PRESENCIAL':'VIRTUAL');const [busy,setBusy]=useState(false);const lock=useRef(false);const router=useRouter(),confirm=useConfirm(),toast=useToast();
 const [coupon,setCoupon]=useState<CouponQuote|null>(null),[expanded,setExpanded]=useState(false),[couponBusy,setCouponBusy]=useState(false);const couponLock=useRef(false);const applied=coupon?.originalSubtotal===price?coupon:null;const q=applied??discountedQuote(price);
 async function run(){if(lock.current||couponLock.current)return;lock.current=true;setBusy(true);try{if(!await confirm({title:'Reservar tutoría',description:`Total con procesamiento: ${formatCurrency(q.total)}. Reserva de 30 minutos para iniciar el pago. Modalidad: ${modality}.`,confirmLabel:'Reservar'}))return;const r=await shoppingRequest<{id:string}>('tutoring/bookings','POST',{slotId,modality,expectedPrice:price,expectedTotal:q.total,couponCode:applied?.code??undefined});trackGaCommerce('generate_lead',{lead_type:'tutoring_reservation'});router.push(`/mi-cuenta/compras/${r.id}`);}catch(e){toast.error(errorMessage(e));}finally{lock.current=false;setBusy(false);}}
 return <div className="space-y-2"><div className="flex flex-wrap items-center gap-2">{mode==='MIXTA'&&<select aria-label="Modalidad de la sesión" value={modality} disabled={busy||couponBusy} onChange={e=>setModality(e.target.value==='VIRTUAL'?'VIRTUAL':'PRESENCIAL')} className="rounded border border-border bg-surface p-2"><option value="VIRTUAL">Virtual</option><option value="PRESENCIAL">Presencial</option></select>}<Button size="sm" disabled={busy||couponBusy} onClick={run}>{busy?'Reservando...':'Reservar'}</Button><button type="button" disabled={busy||couponBusy} aria-expanded={expanded} onClick={()=>setExpanded(!expanded)} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold hover:bg-accent">{expanded?'Ocultar cupón':'Usar cupón'}</button></div>{expanded&&<CouponField scope="TUTORING" slotId={slotId} subtotal={price} value={applied} onChange={setCoupon} disabled={busy} onBusyChange={v=>{couponLock.current=v;setCouponBusy(v);}}/>} <p className="text-xs font-semibold text-foreground">Total con procesamiento: {formatCurrency(q.total)}{applied?' (cupón aplicado)':''}</p></div>;
}
