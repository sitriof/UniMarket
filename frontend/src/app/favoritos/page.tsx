import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Heart } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { favorites } from '@/features/shopping/service';
import { FavoritesDashboard } from '@/features/shopping/FavoritesDashboard';

export const metadata: Metadata = { title: 'Mis favoritos', robots: { index: false, follow: false } };

async function Content() {
  const user = await getCurrentUser();
  if (!user) redirect('/iniciar-sesion');
  return <FavoritesDashboard initial={await favorites(user.id)} />;
}

function Loading() {
  return <div role="status" className="space-y-5"><span className="sr-only">Cargando favoritos…</span><div className="h-24 rounded-2xl bg-border motion-safe:animate-pulse"/><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({length:4},(_,i)=><div key={i} className="h-80 rounded-2xl bg-border motion-safe:animate-pulse"/>)}</div></div>;
}

export default function Page() {
  return <Container className="space-y-5 py-8 sm:py-10">
    <Link href="/mi-cuenta" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Mi cuenta</Link>
    <header className="relative overflow-hidden rounded-3xl bg-secondary p-6 text-white sm:p-9">
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full border-[32px] border-primary/20"/>
      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground sm:size-14"><Heart className="size-7"/></div>
          <div><p className="text-xs font-bold uppercase tracking-widest text-primary">Tu colección personal</p><h1 className="mt-1 text-3xl font-bold sm:text-4xl">Mis favoritos</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-300">Encuentra tus productos guardados y elige qué llevar a tu próxima compra.</p></div>
        </div>
        <Link href="/productos" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Explorar productos</Link>
      </div>
    </header>
    <Suspense fallback={<Loading/>}><Content/></Suspense>
  </Container>;
}
