'use client';
import { useState,useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useToast,useConfirm } from '@/components/providers/FeedbackProvider';
import { shoppingRequest,errorMessage } from '@/features/shopping/client';
export function PinPanel({id,buyer}:{id:string;buyer:boolean}){
 const [pin,setPin]=useState('');const [expires,setExpires]=useState('');const [busy,setBusy]=useState(false);const lock=useRef(false);const router=useRouter();const toast=useToast();const confirm=useConfirm();
 async function run(){if(lock.current)return;lock.current=true;setBusy(true);try{
  if(buyer){const r=await shoppingRequest<{pin:string;expiresAt:string}>(`deliveries/${id}/pin`,'POST',{action:'show'});setPin(r.pin);setExpires(r.expiresAt);}
  else {if(!await confirm({title:'Verificar entrega',description:'Confirma que entregaste todas las unidades y que el comprador te facilitó el código presencialmente.',confirmLabel:'Verificar'}))return;await shoppingRequest(`deliveries/${id}/pin`,'POST',{action:'verify',pin});setPin('');toast.success('Entrega verificada.');router.refresh();}
 }catch(e){if(buyer){setPin('');setExpires('');}toast.error(errorMessage(e));}finally{lock.current=false;setBusy(false);}}
 return <div className="space-y-2 rounded-lg border border-border bg-background p-3"><p className="font-semibold">{buyer?'Código de recepción':'Verificar código de recepción'}</p>{buyer?<><p className="text-sm text-muted">Comparte el código solo después de recibir e inspeccionar todas las unidades. No lo envíes por chat.</p>{pin&&<><p className="text-2xl font-bold tracking-widest">{pin}</p><p className="text-xs text-muted">Vence: {new Date(expires).toLocaleString('es-CO')}</p></>}<Button disabled={busy} onClick={run}>{busy?'Procesando...':'Mostrar código vigente'}</Button></>:<><label className="block text-sm">PIN de seis dígitos<input className="mt-1 w-full rounded-lg border border-border bg-surface p-2" type="text" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={e=>setPin(e.target.value.replace(/[^0-9]/g,''))}/></label><Button disabled={busy||pin.length!==6} onClick={run}>Confirmar entrega</Button></>}</div>;
}
