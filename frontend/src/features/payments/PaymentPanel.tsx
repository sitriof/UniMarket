'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { markGaPaymentStarted } from '@/features/analytics/ga4';
import { Button } from '@/components/ui/Button';
import { shoppingRequest, errorMessage } from '@/features/shopping/client';

type Status = { orderStatus: string; paymentStatus: string | null; transactionId: string | null };
const labels: Record<string,string> = { APPROVED:'Pago aprobado.', PENDING:'Esperando confirmación del pago.', DECLINED:'Pago rechazado. Puedes reintentar.', ERROR:'Error de pago.', CANCELLED:'Pago anulado.', REFUNDED:'Pago reembolsado.' };

export function PaymentPanel({id,paymentStatus,transactionId}:{id:string;paymentStatus:string|null;transactionId:string|null}) {
 const router=useRouter();
 const returned=useSearchParams().get('id');
 const endpoint=`orders/${id}/payment`;
 const [status,setStatus]=useState<Status>({orderStatus:'PENDING_PAYMENT',paymentStatus,transactionId});
 const [value,setValue]=useState(returned??transactionId??'');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [pollError,setPollError]=useState(false);
 const [fallback,setFallback]=useState('');
 const [showManual,setShowManual]=useState(false);
 const lock=useRef(false);
 const auto=useRef<string|null>(null);
 const lastRemote=useRef(0);
 const latest=useRef(status);
 const apply=useCallback((next:Status)=>{
  const prev=latest.current;
  latest.current=next;setStatus(next);
  if(next.transactionId)setValue(v=>v||next.transactionId||'');
  if(next.paymentStatus!==prev.paymentStatus||next.transactionId!==prev.transactionId||next.orderStatus!==prev.orderStatus)router.refresh();
  if(next.paymentStatus!=='PENDING'||next.transactionId||next.orderStatus!=='PENDING_PAYMENT')setFallback('');
 },[router]);
 const read=useCallback(async()=>{
  const next=await shoppingRequest<Status>(endpoint);
  apply(next);return next;
 },[endpoint,apply]);
 const verify=useCallback(async(identifier:string)=>{
  if(lock.current)return;
  lock.current=true;setBusy(true);setMessage('');
  try{
   lastRemote.current=Date.now();
   const r=await shoppingRequest<{status:string}>(endpoint,'PATCH',{transactionId:identifier||undefined});
   setMessage(labels[r.status]??r.status);await read();router.refresh();
  }catch(e){setMessage(errorMessage(e));}finally{lock.current=false;setBusy(false);}
 },[endpoint,read,router]);
 useEffect(()=>{if(returned&&auto.current!==returned){auto.current=returned;void verify(returned);}},[returned,verify]);
 useEffect(()=>{
  let disposed=false;
  async function tick(){
   if(disposed||lock.current||document.visibilityState!=='visible')return;
   lock.current=true;
   try{
    const next=await shoppingRequest<Status>(endpoint);
    if(disposed)return;
    apply(next);setPollError(false);
    if(next.orderStatus==='PENDING_PAYMENT'&&next.paymentStatus==='PENDING'&&next.transactionId&&Date.now()-lastRemote.current>=20000){
     lastRemote.current=Date.now();
     await shoppingRequest(endpoint,'PATCH',{transactionId:next.transactionId});
     if(!disposed){const updated=await shoppingRequest<Status>(endpoint);if(!disposed)apply(updated);}
    }
   }catch{if(!disposed)setPollError(true);}finally{lock.current=false;}
  }
  const timer=window.setInterval(()=>void tick(),5000);
  const onVisible=()=>void tick();
  document.addEventListener('visibilitychange',onVisible);window.addEventListener('focus',onVisible);
  return()=>{disposed=true;window.clearInterval(timer);document.removeEventListener('visibilitychange',onVisible);window.removeEventListener('focus',onVisible);};
 },[endpoint,apply]);
 async function start(){
  if(lock.current)return;
  if(status.paymentStatus==='PENDING'&&!window.confirm('Continúa solo si verificaste que no existe una transacción para este intento en Wompi Sandbox. ¿Reabrir checkout?'))return;
  // Abrir sincrónicamente desde el clic para evitar el bloqueo de ventanas emergentes.
  const tab=window.open('about:blank','_blank');
  if(tab){try{tab.opener=null;tab.document.title='Abriendo Wompi';tab.document.body.textContent='Abriendo el checkout seguro de Wompi…';}catch{}}
  lock.current=true;setBusy(true);setMessage('');setFallback('');
  try{
   const r=await shoppingRequest<{url:string}>(endpoint,'POST');
   const url=new URL(r.url);
   if(url.origin!=='https://checkout.wompi.co'||url.pathname!=='/p/')throw new Error('Dirección de checkout no válida.');
   markGaPaymentStarted(id);
   setFallback(url.href);
   if(tab&&!tab.closed){try{tab.location.replace(url.href);setFallback('');}catch{tab.close();}}
   setMessage('Completa el pago en Wompi y vuelve a esta pestaña.');
   await read();router.refresh();
  }catch(e){if(tab&&!tab.closed)tab.close();setMessage(errorMessage(e));router.refresh();}finally{lock.current=false;setBusy(false);}
 }
 const pending=status.paymentStatus==='PENDING';
 const canStart=status.orderStatus==='PENDING_PAYMENT'&&status.paymentStatus!=='APPROVED'&&(!pending||!status.transactionId);
 return <div className="space-y-4 rounded-lg border border-border p-4">
  <p className="font-semibold">Pago con Wompi · Sandbox</p>
  <p className="text-sm text-muted">No se utilizará dinero real. Usa únicamente datos de prueba oficiales.</p>
  {status.paymentStatus&&<p role="status" className="rounded-lg bg-background p-3 text-sm font-medium">{labels[status.paymentStatus]??status.paymentStatus}</p>}
  {pending&&<p className="text-sm text-muted">Conserva esta pestaña abierta. Consultamos el estado registrado automáticamente. {status.transactionId?'También consultamos Wompi periódicamente.':'Si aún no recibimos el identificador, la verificación manual sigue disponible durante las pruebas locales.'}</p>}
  {canStart&&<Button disabled={busy} onClick={()=>void start()}>{busy?'Procesando…':pending?'Volver a abrir checkout':status.paymentStatus?'Reintentar pago':'Pagar con Wompi'}</Button>}
  {fallback&&canStart&&<p className="text-sm">Si no se abrió la pestaña, <a className="font-semibold underline" href={fallback} target="_blank" rel="noopener noreferrer">abrir checkout en otra pestaña</a>.</p>}
  {status.paymentStatus&&status.orderStatus==='PENDING_PAYMENT'&&<><button type="button" className="block text-sm underline" onClick={()=>setShowManual(v=>!v)}>{showManual?'Ocultar verificación manual':'Verificación manual (pruebas Sandbox)'}</button>{showManual&&<div className="space-y-2"><label className="block text-sm">Identificador de transacción Wompi<input className="mt-1 w-full rounded-lg border border-border p-2" value={value} onChange={e=>setValue(e.target.value)} placeholder="ID de transacción Sandbox" maxLength={128}/></label><Button variant="outline" disabled={busy||!value.trim()} onClick={()=>void verify(value.trim())}>Verificar estado del pago</Button><p className="text-xs text-muted">El administrador puede recuperar el ID desde el Dashboard Sandbox. No se libera la reserva automáticamente después de iniciar el pago.</p></div>}</>}
  {pollError&&<p className="text-sm text-muted">No se pudo actualizar el estado temporalmente. Volveremos a consultar mientras esta pestaña esté activa.</p>}
  {message&&<p role="status" className="text-sm">{message}</p>}
 </div>;
}
