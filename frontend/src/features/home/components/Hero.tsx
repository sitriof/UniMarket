import { ArrowRight, ArrowUpRight, BookOpen, GraduationCap, Package, FileText, Search, ShoppingBag, MapPin } from 'lucide-react';
import Link from 'next/link';
import Form from 'next/form';
import { Container } from '@/components/ui/Container';

const pathways = [
  { title: 'Productos físicos', detail: 'Materiales, libros y tecnología', href: '/productos?tipo=physical', Icon: Package },
  { title: 'Recursos digitales', detail: 'Apuntes, guías y talleres', href: '/productos?tipo=digital', Icon: FileText },
  { title: 'Tutorías académicas', detail: 'Aprende con otros estudiantes', href: '/tutorias', Icon: GraduationCap },
];

export function Hero() {
  return <section aria-labelledby="hero-title" className="pt-5 sm:pt-8">
    <Container>
      <div className="relative isolate overflow-hidden rounded-3xl bg-secondary text-white shadow-sm">
        <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-48 -z-10 size-[520px] rounded-full border-[56px] border-primary/15"/>
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-1/4 -z-10 size-80 rounded-full border border-white/10"/>
        <div className="grid items-center gap-7 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:p-12">
          <div className="min-w-0 space-y-5">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-xs font-bold uppercase tracking-widest text-primary"><MapPin className="size-4 shrink-0"/> Tu comunidad universitaria · Cartagena</p>
            <h1 id="hero-title" className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">Compra, vende y <span className="text-primary">aprende en comunidad.</span></h1>
            <p className="max-w-xl text-base leading-relaxed text-gray-300 sm:text-lg">Encuentra los materiales que necesitas, descubre apuntes y ejercicios resueltos, o reserva una tutoría para afrontar tu semestre.</p>
            <Form action="/productos" role="search" aria-label="Buscar productos en el marketplace" className="flex min-w-0 overflow-hidden rounded-xl bg-surface p-1.5 text-foreground shadow-lg">
              <label htmlFor="home-search" className="sr-only">Buscar productos y recursos</label>
              <Search aria-hidden="true" className="ml-3 mt-3 size-5 shrink-0 text-muted"/>
              <input id="home-search" name="q" type="search" maxLength={120} placeholder="Ej. cálculo, Java, calculadoras…" className="min-w-0 flex-1 rounded-lg bg-transparent px-3 py-3 text-sm placeholder:text-muted"/>
              <button type="submit" className="shrink-0 rounded-lg bg-primary px-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover sm:px-5">Buscar <ArrowRight aria-hidden="true" className="ml-1 hidden size-4 sm:inline"/></button>
            </Form>
            <div className="flex flex-wrap gap-3"><Link href="/productos" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary-hover">Explorar productos <ArrowRight className="size-4"/></Link><Link href="/tutorias" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 px-5 text-sm font-semibold hover:bg-white/10"><GraduationCap className="size-5 text-primary"/> Buscar tutorías</Link></div>
          </div>
          <div className="min-w-0 space-y-3 rounded-3xl border border-white/15 bg-white/5 p-4 sm:p-5">
            <div className="flex items-center gap-3 px-1 pb-1"><div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><ShoppingBag className="size-7"/></div><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Explora UniMarket</p><p className="font-bold">Todo para tu semestre</p></div></div>
            {pathways.map(({title,detail,href,Icon},i)=><Link key={href} href={href} className={`group flex min-w-0 items-center gap-3 rounded-2xl p-4 transition ${i===0?'bg-primary text-primary-foreground hover:bg-primary-hover':i===1?'bg-accent text-accent-foreground hover:bg-primary':'bg-surface text-foreground hover:bg-accent'}`}><div className="grid size-12 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Icon className="size-6"/></div><div className="min-w-0 flex-1"><p className="font-bold">{title}</p><p className="mt-1 text-xs leading-relaxed opacity-80">{detail}</p></div><ArrowUpRight aria-hidden="true" className="size-5 shrink-0 transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"/></Link>)}
            <Link href="/publicar" className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 px-3 text-center text-sm font-semibold hover:bg-white/10"><BookOpen className="size-4 text-primary"/> ¿Tienes algo para compartir? Publica aquí <ArrowRight className="size-4 shrink-0"/></Link>
          </div>
        </div>
      </div>
    </Container>
  </section>;
}
