import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, UserRound } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { accountInfo } from '@/features/account/service';
import { AccountSettings } from '@/features/account/AccountSettings';

export const metadata: Metadata = { title: 'Configuración y seguridad', robots: { index: false, follow: false } };

async function Content() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect('/iniciar-sesion');
  const info = await accountInfo(user.id);
  return <AccountSettings info={info}/>;
}

function Loading() {
  return <div role="status" className="space-y-5"><span className="sr-only">Cargando configuración…</span><div className="grid gap-3 sm:grid-cols-3">{[1,2,3].map(i => <div key={i} className="h-36 rounded-2xl bg-border motion-safe:animate-pulse"/>)}</div><div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]"><div className="h-56 rounded-2xl bg-border motion-safe:animate-pulse"/><div className="h-96 rounded-2xl bg-border motion-safe:animate-pulse"/></div></div>;
}

export default function Page() {
  return <Container className="space-y-5 py-8 sm:py-10">
    <Link href="/mi-cuenta" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Mi cuenta</Link>
    <header className="relative overflow-hidden rounded-3xl bg-secondary p-6 text-white sm:p-9">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border-[30px] border-primary/20"/>
      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div className="flex min-w-0 items-start gap-4"><div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground sm:size-14"><ShieldCheck className="size-7"/></div><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Centro de seguridad</p><h1 className="mt-1 text-2xl font-bold sm:text-4xl">Configuración y seguridad</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-300">Administra tus datos de acceso, revisa tus sesiones y protege tu identidad en UniMarket.</p></div></div>
        <Link href="/mi-cuenta/perfil" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"><UserRound className="size-4"/> Mi perfil</Link>
      </div>
    </header>
    <Suspense fallback={<Loading/>}><Content/></Suspense>
  </Container>;
}
