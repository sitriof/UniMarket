'use client';
import {useState,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {Button} from '@/components/ui/Button';
import {useToast} from '@/components/providers/FeedbackProvider';
import {shoppingRequest,errorMessage} from '@/features/shopping/client';
export function CaseResponse({id}:{id:string}){
 const [status,setStatus]=useState('IN_REVIEW');const [response,setResponse]=useState('');const [busy,setBusy]=useState(false);const lock=useRef(false);const router=useRouter();const toast=useToast();
 async function save(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(lock.current)return;lock.current=true;setBusy(true);try{await shoppingRequest('admin/cases','PATCH',{id,status,response:response.trim()});setResponse('');toast.success('Solicitud actualizada.');router.refresh();}catch(e){toast.error(errorMessage(e));}finally{lock.current=false;setBusy(false);}}
 return <form onSubmit={save} className="min-w-60 space-y-2"><label className="block text-xs font-semibold">Estado<select value={status} onChange={e=>setStatus(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-surface p-2 text-sm"><option value="IN_REVIEW">En revisión</option><option value="RESOLVED">Resolver</option><option value="DISMISSED">Descartar</option></select></label><label className="block text-xs font-semibold">Respuesta visible al solicitante<textarea required minLength={5} maxLength={2000} rows={3} value={response} onChange={e=>setResponse(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-surface p-2 text-sm"/></label><Button type="submit" size="sm" disabled={busy||response.trim().length<5}>{busy?'Guardando…':'Actualizar solicitud'}</Button></form>;
}
