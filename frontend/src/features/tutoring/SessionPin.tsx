'use client';
import { useState,useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useToast,useConfirm } from '@/components/providers/FeedbackProvider';
import { shoppingRequest,errorMessage } from '@/features/shopping/client';
export function SessionPin({id,student}:{id:string;student:boolean}){
 const [pin,setPin]=useState('');const [expires,setExpires]=useState('');const [busy,setBusy]=useState(false);const lock=useRef(false);const router=useRouter();const toast=useToast();const confirm=useConfirm();
 async function run(){if(lock.current)return;lock.current=true;setBusy(true);try{
  if(student){const r=await shoppingRequest<{pin:string;expiresAt:string}>(`tutoring/bookings/${id}/pin`,'POST',{action:'show'});setPin(r.pin);setExpires(r.expiresAt);}
  else {if(!await confirm({title:'Verificar sesión',description:'Confirma que la sesión terminó y el estudiante te facilitó el código.',confirmLabel:'Verificar'}))return;await shoppingRequest(`tutoring/bookings/${id}/pin`,'POST',{action:'verify',pin});setPin('');toast.success('Sesión verificada.');router.refresh();}
 }catch(e){if(student){setPin('');setExpires('');}toast.error(errorMessage(e));}finally{lock.current=false;setBusy(false);}}
 return <div className="space-y-2 rounded-lg border border-border bg-background p-3"><p className="font-semibold">{student?'Código de sesión':'Verificar código de sesión'}</p>{student?<><p className="text-sm text-muted">Disponible al finalizar el horario reservado. Comparte el código solo si recibiste la tutoría completa.</p>{pin&&<><p className="text-2xl font-bold tracking-widest">{pin}</p><p className="text-xs text-muted">Vence: {new Date(expires).toLocaleString('es-CO')}</p></>}<Button disabled={busy} onClick={run}>{busy?'Procesando...':'Mostrar código vigente'}</Button></>:<><label className="block text-sm">PIN de seis dígitos<input className="mt-1 w-full rounded-lg border border-border bg-surface p-2" type="text" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={e=>setPin(e.target.value.replace(/[^0-9]/g,''))}/></label><Button disabled={busy||pin.length!==6} onClick={run}>Confirmar sesión</Button></>}</div>;
}
