import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { cart } from '@/features/shopping/service';
import { Checkout } from '@/features/orders/Checkout';
export const metadata: Metadata = {title:'Finalizar compra',robots:{index:false,follow:false}};
async function Content(){await connection();const user=await getCurrentUser();if(!user)redirect('/iniciar-sesion');const data=await cart(user.id);if(!data.items.length)redirect('/carrito');return <Checkout data={data}/>;}
export default function Page(){return <Container className="space-y-6 py-8 sm:py-12"><Suspense fallback={<div role="status" className="min-h-80 rounded-3xl border border-border bg-surface p-8 text-muted">Cargando pedido…</div>}><Content/></Suspense></Container>;}
