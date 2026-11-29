import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, UserRound } from 'lucide-react';
import { redirect } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { myProfile } from '@/features/profiles/service';
import { ProfileEditor } from '@/features/profiles/ProfileEditor';
export const metadata = { title: 'Mi perfil', robots: { index: false, follow: false } };
async function Content() {
  const user = await getCurrentUser();
  if (!user) redirect('/iniciar-sesion');
  const profile = await myProfile(user.id);
  if (!profile) redirect('/iniciar-sesion');
  return <ProfileEditor key={profile.id} id={profile.id} name={profile.name} avatarKey={profile.avatarKey} bio={profile.bio} publicProgram={profile.publicProgram} publicFaculty={profile.publicFaculty}/>;
}
export default function Page() {
  return <Container className="space-y-5 py-8 sm:py-10">
    <Link href="/mi-cuenta" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Mi cuenta</Link>
    <header className="relative overflow-hidden rounded-3xl bg-secondary p-6 text-white sm:p-9">
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-28 size-80 rounded-full border-[32px] border-primary/20"/>
      <div className="relative flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground sm:size-16"><UserRound className="size-7 sm:size-9"/></div>
        <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-widest text-primary">Tu identidad en UniMarket</p><h1 className="mt-1 text-3xl font-bold sm:text-4xl">Mi perfil</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-300">Personaliza tu presencia en la comunidad universitaria. Comparte tu formación, tus intereses y una fotografía de perfil.</p></div>
      </div>
    </header>
    <Suspense fallback={<div role="status" className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_350px]"><div className="h-96 rounded-2xl bg-border motion-safe:animate-pulse"/><div className="h-80 rounded-2xl bg-border motion-safe:animate-pulse"/><span className="sr-only">Cargando perfil…</span></div>}><Content/></Suspense>
  </Container>;
}
