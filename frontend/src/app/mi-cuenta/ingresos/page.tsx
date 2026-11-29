import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Wallet } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { income } from '@/features/finance/service';
import { IncomeDashboard } from '@/features/finance/IncomeDashboard';
export const metadata = { title: 'Mis ingresos', robots: { index: false, follow: false } };
async function Content() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect('/iniciar-sesion');
  return <IncomeDashboard data={await income(user.id)}/>;
}
function Loading() {
  return <div role="status" className="space-y-5"><span className="sr-only">Cargando ingresos…</span><div className="h-64 rounded-3xl bg-secondary/10 motion-safe:animate-pulse"/><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:4},(_,i)=><div key={i} className="h-32 rounded-2xl bg-border motion-safe:animate-pulse"/>)}</div><div className="h-64 rounded-2xl bg-border motion-safe:animate-pulse"/></div>;
}
export default function Page() {
  return <Container className="space-y-5 py-8 sm:py-10">
    <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/mi-cuenta" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Mi cuenta</Link><span className="inline-flex items-center gap-2 text-xs font-semibold text-muted"><Wallet className="size-4"/> Centro financiero</span></div>
    <Suspense fallback={<Loading/>}><Content/></Suspense>
  </Container>;
}
