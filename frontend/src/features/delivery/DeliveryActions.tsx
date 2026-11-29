'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/providers/FeedbackProvider';
import { shoppingRequest,errorMessage } from '@/features/shopping/client';
export function DeliveryActions({id,action}:{id:string;action:'coordinate'|'ready'|'download'}){
 const [busy,setBusy]=useState(false);const router=useRouter();const toast=useToast();
 const labels={coordinate:'Iniciar coordinación',ready:'Marcar listo para entrega',download:'Descargar recurso'};
 async function run(){if(busy)return;setBusy(true);try{
 if(action==='download'){
 const res=await fetch(`/api/v1/deliveries/${id}/download`,{method:'POST',credentials:'same-origin'});
 if(!res.ok){const result=await res.json().catch(()=>({}));throw new Error(result.message||'No se pudo descargar.');}
 const blob=await res.blob();const encoded=res.headers.get('Content-Disposition')?.split("filename*=UTF-8''")[1];
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=encoded?decodeURIComponent(encoded):'recurso';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 toast.success('Descarga iniciada.');
 }else{await shoppingRequest(`deliveries/${id}`,'POST',{action});toast.success('Entrega actualizada.');}
 router.refresh();
 }catch(e){toast.error(errorMessage(e));}finally{setBusy(false);}}
 return <Button type="button" disabled={busy} onClick={run}>{busy?'Procesando...':labels[action]}</Button>;
}
