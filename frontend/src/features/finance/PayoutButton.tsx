'use client';
import {useState,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {Button} from '@/components/ui/Button';
import {useConfirm,useToast} from '@/components/providers/FeedbackProvider';
import {shoppingRequest,errorMessage} from '@/features/shopping/client';
export function PayoutButton({enabled}:{enabled:boolean}){
 const [busy,setBusy]=useState(false);const lock=useRef(false);const router=useRouter();const confirm=useConfirm();const toast=useToast();
 async function submit(){if(lock.current||!enabled)return;lock.current=true;setBusy(true);try{if(!await confirm({title:'Simular desembolso',description:'Se registrará una liquidación académica. No se transferirá dinero.',confirmLabel:'Simular'}))return;await shoppingRequest('finance/payouts','POST');toast.success('Liquidación simulada registrada.');router.refresh();}catch(e){toast.error(errorMessage(e));}finally{lock.current=false;setBusy(false);}}
 return <Button disabled={!enabled||busy} onClick={submit}>{busy?'Procesando...':'Simular desembolso'}</Button>;
}
