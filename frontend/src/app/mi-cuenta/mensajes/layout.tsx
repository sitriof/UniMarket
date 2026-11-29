import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, MessagesSquare } from 'lucide-react';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { Workspace } from '@/features/messages/MessagesUI';

export const metadata = { title: 'Mensajes', robots: { index: false, follow: false } };

async function Content() {
  if (!await getCurrentUser()) redirect('/iniciar-sesion');
  return <Workspace/>;
}
export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-[1600px] space-y-4 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
    <Link href="/mi-cuenta" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Mi cuenta</Link>
    <header className="relative overflow-hidden rounded-2xl bg-secondary px-5 py-5 text-white sm:px-7"><div aria-hidden className="absolute -right-12 -top-28 size-64 rounded-full border-[28px] border-primary/20"/><div className="relative flex items-center gap-4"><div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><MessagesSquare className="size-7"/></div><div><h1 className="text-xl font-bold sm:text-2xl">Mensajes UniMarket</h1><p className="mt-1 text-sm text-gray-300">Tus conversaciones, compras y tutorías en un solo lugar.</p></div></div></header>
    <Suspense fallback={<div role="status" className="h-[min(75dvh,720px)] min-h-[450px] lg:h-[720px] rounded-2xl border border-border bg-surface p-8 text-center text-muted">Cargando mensajes…</div>}><Content /></Suspense>
    {children}
  </div>;
}
