'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useConfirm, useToast } from '@/components/providers/FeedbackProvider';
import { shoppingRequest, shoppingChanged, errorMessage } from '@/features/shopping/client';
export function CancelButton({id}:{id:string}){const [busy,setBusy]=useState(false);const confirm=useConfirm();const toast=useToast();const router=useRouter();async function cancel(){if(busy)return;setBusy(true);try{if(!await confirm({title:'Cancelar pedido',description:'Se liberará el inventario reservado. Los productos no volverán automáticamente al carrito.',confirmLabel:'Cancelar pedido',danger:true}))return;await shoppingRequest('orders/'+id,'DELETE');shoppingChanged();toast.success('Pedido cancelado.');router.refresh();}catch(e){toast.error(errorMessage(e));router.refresh();}finally{setBusy(false);}}return <Button variant="danger" disabled={busy} onClick={cancel}>Cancelar pedido</Button>;}
