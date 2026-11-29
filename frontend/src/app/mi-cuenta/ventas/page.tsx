import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { sellerDashboard } from '@/features/sales/service';
import { SalesDashboard } from '@/features/sales/SalesDashboard';
export const metadata: Metadata = {title:'Mis ventas',robots:{index:false,follow:false}};
async function Content(){
  await connection();
  const user=await getCurrentUser();
  if(!user)redirect('/iniciar-sesion');
  return <SalesDashboard rows={await sellerDashboard(user.id)}/>;
}
export default function Page(){return <Container className="space-y-5 py-8"><Link href="/mi-cuenta" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Mi cuenta</Link><Suspense fallback={<div role="status" className="space-y-4"><div className="h-44 rounded-3xl bg-secondary"/><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[1,2,3,4].map(i=><div key={i} className="h-28 rounded-2xl border border-border bg-surface motion-safe:animate-pulse"/>)}</div><p className="text-sm text-muted">Cargando ventas…</p></div>}><Content/></Suspense></Container>;}
