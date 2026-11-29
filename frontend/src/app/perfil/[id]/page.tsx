import {Recognition} from '@/features/growth/Recognition';
import {ReportEntry} from '@/features/community/ReportEntry';
import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {ArrowRight, CalendarDays, GraduationCap, Package, Store, MessageSquare, BookOpen, ChevronLeft} from 'lucide-react';
import {Container} from '@/components/ui/Container';
import {idSchema} from '@/features/shopping/request';
import {publicProfile} from '@/features/profiles/service';
import {Avatar} from '@/features/profiles/Avatar';
import {ProfileTabs} from '@/features/profiles/ProfileTabs';
import {Rating,ReviewList} from '@/features/reviews/Rating';
import {ProductGrid} from '@/features/marketplace/components/ProductGrid';
import {formatCurrency} from '@/lib/formatters';
export const metadata={title:'Perfil público',robots:{index:false,follow:true}};
type Props={params:Promise<{id:string}>};
async function Content({params}:Props){
  const {id}=await params;if(!idSchema.safeParse(id).success)notFound();const p=await publicProfile(id);if(!p)notFound();const u=p.user;
  const reviews=p.reviews;
  return <div className="mx-auto max-w-6xl space-y-6">
    <Link href="/productos" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-foreground"><ChevronLeft className="size-4"/> Explorar marketplace</Link>
    <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <div className="relative overflow-hidden bg-secondary px-6 pb-16 pt-8 text-white sm:px-8 sm:pb-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-28 size-72 rounded-full border-[36px] border-primary/20"/>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-28 size-56 rounded-full border border-white/15"/>
        <div className="relative inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-primary"><GraduationCap className="size-4"/> COMUNIDAD UNIMARKET</div>
      </div>
      <div className="relative space-y-6 px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end"><Avatar {...u} large/><div className="min-w-0 flex-1 sm:pt-14"><h1 className="wrap-anywhere text-2xl font-bold tracking-tight sm:text-3xl">{u.name}</h1><div className="mt-2 flex flex-wrap gap-2"><Recognition userId={u.id} role="SELLER" average={p.seller._avg.rating} count={p.seller._count.rating}/><Recognition userId={u.id} role="TUTOR" average={p.tutor._avg.rating} count={p.tutor._count.rating}/></div><p className="mt-1 text-sm text-muted">{[u.publicProgram,u.publicFaculty].filter(Boolean).join(' · ')||'Comunidad universitaria'}</p></div></div>
        <p className="flex items-center gap-2 text-sm text-muted"><CalendarDays className="size-4 shrink-0"/> Miembro desde {u.createdAt.toLocaleDateString('es-CO',{month:'long',year:'numeric',timeZone:'America/Bogota'})}</p>
        {u.bio&&<div className="rounded-xl bg-background p-4"><h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Sobre mí</h2><p className="whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed">{u.bio}</p></div>}
        <div className="grid gap-3 sm:grid-cols-2">
          {[{label:'Reputación como vendedor',icon:Store,r:p.seller,total:p.sales,detail:'Líneas de compra entregadas'},{label:'Reputación como tutor',icon:GraduationCap,r:p.tutor,total:p.sessions,detail:'Tutorías completadas'}].map(({label,icon:Icon,r,total,detail})=><article key={label} className="rounded-xl border border-border bg-background p-4 sm:p-5"><div className="flex items-start gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Icon className="size-5"/></div><div className="min-w-0"><Rating average={r._avg.rating} count={r._count.rating} label={label}/></div></div><div className="mt-4 flex items-center gap-3 border-t border-border pt-3"><span className="text-2xl font-bold tabular-nums">{total}</span><span className="text-xs text-muted">{detail}</span></div></article>)}
        </div>
      </div>
    </section>
    <ReportEntry kind="USER" targetId={u.id} ownerId={u.id}/>
    <ProfileTabs counts={[p.products.length,p.services.length,reviews.length]} products={<section className="space-y-4"><div><h2 className="flex items-center gap-2 text-xl font-bold"><Package className="size-5 text-muted"/> Productos disponibles</h2><p className="mt-1 text-sm text-muted">Explora las publicaciones activas de este usuario.</p></div><ProductGrid products={p.products} emptyTitle="Sin productos disponibles" emptyDescription="Consulta nuevamente más adelante."/></section>} tutoring={<section className="space-y-4"><div><h2 className="flex items-center gap-2 text-xl font-bold"><GraduationCap className="size-5 text-muted"/> Tutorías activas</h2><p className="mt-1 text-sm text-muted">Aprende con los servicios académicos de este perfil.</p></div>{p.services.length?<div className="grid gap-4 md:grid-cols-2">{p.services.map(s=><article key={s.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm"><div className="flex items-start gap-3"><div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent"><BookOpen className="size-6"/></div><div className="min-w-0"><h3 className="wrap-anywhere text-lg font-bold">{s.title}</h3><span className="text-xs text-muted">{s.modality==='MIXTA'?'Virtual o presencial':s.modality==='VIRTUAL'?'Virtual':'Presencial'}</span></div></div><p className="whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed text-muted">{s.description}</p><div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><p className="text-xl font-bold">{formatCurrency(s.hourlyPrice)}<span className="text-xs font-normal text-muted"> / hora</span></p><Link href={`/tutorias?servicio=${s.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Ver horarios <ArrowRight className="size-4"/></Link></div></article>)}</div>:<div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center"><GraduationCap className="mx-auto mb-3 size-10 text-muted"/><p className="font-semibold">Sin tutorías activas</p><p className="mt-1 text-sm text-muted">Los servicios de este tutor aparecerán aquí.</p></div>}</section>} reviews={<section className="space-y-5"><div><h2 className="flex items-center gap-2 text-xl font-bold"><MessageSquare className="size-5 text-muted"/> Opiniones personales verificadas</h2><p className="mt-1 text-sm text-muted">Últimas opiniones de compras y tutorías completadas.</p></div><div className="grid gap-5 lg:grid-cols-2"><div className="space-y-3"><h3 className="font-bold">Como vendedor</h3><ReviewList rows={reviews.filter(r=>r.role==='SELLER')}/></div><div className="space-y-3"><h3 className="font-bold">Como tutor</h3><ReviewList rows={reviews.filter(r=>r.role==='TUTOR')}/></div></div></section>}/>
  </div>;
}
export default function Page(props:Props){return <Container className="py-8"><Suspense fallback={<p role="status">Cargando perfil...</p>}><Content {...props}/></Suspense></Container>;}
