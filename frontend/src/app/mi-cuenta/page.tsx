import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight, ArrowUpRight, CalendarDays, Gift, UserRound, ShoppingBag,
  ShoppingCart, Package, Heart, GraduationCap, MessagesSquare, ShieldCheck,
  Settings, Wallet, Store, Headphones, Plus, LayoutDashboard, BookOpen,
  type LucideIcon,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { LogoutButton } from '@/features/auth/components/LogoutButton';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { Avatar } from '@/features/profiles/Avatar';
import { accountDashboard } from '@/features/account/dashboard';

export const metadata: Metadata = { title: 'Mi cuenta', robots: { index: false, follow: false } };

type Module = { title: string; description: string; icon: LucideIcon; href: string; detail?: string };
type Group = { title: string; description: string; icon: LucideIcon; modules: Module[] };
const card = 'rounded-2xl border border-border bg-surface shadow-sm';
const number = new Intl.NumberFormat('es-CO');
const quantity = (n: number, singular: string, plural: string) => `${number.format(n)} ${n === 1 ? singular : plural}`;

function ModuleCard({ item }: { item: Module }) {
  const Icon = item.icon;
  return <Link href={item.href} className="group flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-primary-hover hover:shadow-md focus-visible:outline-primary">
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-secondary transition group-hover:bg-primary"><Icon aria-hidden="true" className="size-6"/></div>
      <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-muted transition group-hover:text-foreground"/>
    </div>
    <h3 className="break-words text-base font-bold">{item.title}</h3>
    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{item.description}</p>
    {item.detail !== undefined && <p className="mt-4 border-t border-border pt-3 text-xs font-semibold text-foreground">{item.detail}</p>}
  </Link>;
}

function ModuleGroup({ group }: { group: Group }) {
  const Icon = group.icon;
  return <section className="space-y-4" aria-label={group.title}>
    <div className="flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="size-5" aria-hidden="true"/></div>
      <div><h2 className="text-xl font-bold tracking-tight">{group.title}</h2><p className="mt-1 text-sm text-muted">{group.description}</p></div>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{group.modules.map(item => <ModuleCard key={item.href} item={item}/>)}</div>
  </section>;
}

async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) redirect('/iniciar-sesion');
  const d = await accountDashboard(user.id);
  if (!d.profile) redirect('/iniciar-sesion');
  const profile = d.profile;
  const academic = [profile.publicProgram, profile.publicFaculty].filter(Boolean).join(' · ');
  const memberSince = user.createdAt.toLocaleDateString('es-CO', { month: 'long', year: 'numeric', timeZone: 'America/Bogota' });
  const metrics = [
    { title: 'Pedidos registrados', value: d.orders, detail: 'Todos los estados', icon: ShoppingBag, href: '/mi-cuenta/compras' },
    { title: 'Entregas pendientes', value: d.deliveries, detail: 'Artículos pagados por entregar o descargar', icon: Package, href: '/mi-cuenta/ventas' },
    { title: 'Favoritos guardados', value: d.saved, detail: 'Tu colección personal', icon: Heart, href: '/favoritos' },
    { title: 'Mensajes sin leer', value: d.messages, detail: 'Conversaciones comerciales', icon: MessagesSquare, href: '/mi-cuenta/mensajes' },
  ];
  const groups: Group[] = [
    { title: 'Compras y favoritos', description: 'Organiza tus próximas compras y consulta tus pedidos.', icon: ShoppingBag, modules: [
      { title: 'Mis compras', description: 'Consulta tus pagos, entregas, recursos digitales y tutorías contratadas.', icon: ShoppingBag, href: '/mi-cuenta/compras', detail: quantity(d.orders, 'pedido registrado', 'pedidos registrados') },
      { title: 'Mis favoritos', description: 'Revisa los productos que guardaste para después.', icon: Heart, href: '/favoritos', detail: quantity(d.saved, 'producto guardado', 'productos guardados') },
      { title: 'Mi carrito', description: 'Revisa los artículos seleccionados y continúa tu compra.', icon: ShoppingCart, href: '/carrito' },
    ] },
    { title: 'Mi actividad comercial', description: 'Administra tus productos, ventas y ganancias.', icon: Store, modules: [
      { title: 'Mis publicaciones', description: 'Gestiona tus productos físicos y recursos académicos.', icon: Package, href: '/mi-cuenta/publicaciones', detail: quantity(d.publications, 'publicación registrada', 'publicaciones registradas') },
      { title: 'Mis ventas', description: 'Consulta compradores, coordina entregas y verifica los pedidos.', icon: Store, href: '/mi-cuenta/ventas', detail: quantity(d.deliveries, 'artículo pagado por entregar', 'artículos pagados por entregar') },
      { title: 'Mis ingresos', description: 'Consulta tus ganancias, movimientos y liquidaciones simuladas.', icon: Wallet, href: '/mi-cuenta/ingresos' },
    ] },
    { title: 'Actividad académica', description: 'Comparte conocimientos y organiza tus sesiones de estudio.', icon: GraduationCap, modules: [
      { title: 'Mis tutorías', description: 'Gestiona servicios, disponibilidad y reservas recibidas.', icon: GraduationCap, href: '/mi-cuenta/tutorias', detail: quantity(d.sessions, 'sesión confirmada por completar', 'sesiones confirmadas por completar') },
      { title: 'Explorar tutorías', description: 'Encuentra apoyo académico de otros estudiantes.', icon: BookOpen, href: '/tutorias' },
    ] },
    { title: 'Comunidad y comunicación', description: 'Conecta con otros estudiantes y recibe ayuda.', icon: MessagesSquare, modules: [
      { title: 'Mis mensajes', description: 'Conversa con compradores, vendedores y tutores.', icon: MessagesSquare, href: '/mi-cuenta/mensajes', detail: quantity(d.messages, 'mensaje sin leer', 'mensajes sin leer') },
      { title: 'Mis referidos', description: 'Comparte tu invitación y consulta tus resultados.', icon: Gift, href: '/mi-cuenta/referidos' },
      { title: 'Soporte y reportes', description: 'Solicita ayuda y consulta el estado de tus reportes.', icon: Headphones, href: '/mi-cuenta/soporte' },
    ] },
    { title: 'Perfil y seguridad', description: 'Personaliza tu identidad y protege tu cuenta.', icon: Settings, modules: [
      { title: 'Mi perfil', description: 'Edita tu fotografía, presentación e información académica pública.', icon: UserRound, href: '/mi-cuenta/perfil' },
      { title: 'Configuración y seguridad', description: 'Administra tus datos de acceso, contraseña y sesiones.', icon: ShieldCheck, href: '/mi-cuenta/configuracion' },
    ] },
  ];

  return <div className="space-y-8">
    <header className="relative isolate overflow-hidden rounded-3xl bg-secondary p-6 text-white shadow-sm sm:p-9">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full border-[32px] border-primary/20"/>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 right-16 size-80 rounded-full border border-white/10"/>
      <div className="relative space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary"><LayoutDashboard className="size-4"/> Centro de usuario</div><span className="inline-flex items-center gap-2 text-xs font-semibold text-gray-200"><span className="size-2 rounded-full bg-green-400" aria-hidden="true"/> Cuenta activa</span></div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar id={profile.id} name={profile.name} avatarKey={profile.avatarKey} large/>
          <div className="min-w-0 flex-1"><h1 className="text-sm font-semibold text-primary">Mi cuenta</h1><p className="mt-1 wrap-anywhere text-2xl font-bold tracking-tight sm:text-4xl">{user.name}</p><p className="mt-2 wrap-anywhere text-sm text-gray-300">{academic || 'Comunidad universitaria'}</p><p className="mt-1 wrap-anywhere text-sm text-gray-300">{user.email}</p><p className="mt-3 flex items-center gap-2 text-xs text-gray-300"><CalendarDays className="size-4 shrink-0"/> Miembro desde {memberSince}</p></div>
          <div className="flex flex-col gap-2 sm:shrink-0"><Link href="/mi-cuenta/perfil" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"><UserRound className="size-4"/> Editar perfil</Link><Link href={`/perfil/${profile.id}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold hover:bg-white/10">Ver perfil público <ArrowUpRight className="size-4"/></Link></div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-white/15 pt-5"><Link href="/publicar" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold hover:bg-white/20"><Plus className="size-4 text-primary"/> Publicar producto</Link><Link href="/productos" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold hover:bg-white/20"><ShoppingBag className="size-4 text-primary"/> Explorar productos</Link><Link href="/mi-cuenta/tutorias" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold hover:bg-white/20"><GraduationCap className="size-4 text-primary"/> Gestionar tutorías</Link></div>
      </div>
    </header>

    <section aria-label="Resumen de actividad" className="space-y-3"><div><h2 className="text-xl font-bold">Tu actividad de un vistazo</h2><p className="mt-1 text-sm text-muted">Resumen de los registros de tu cuenta.</p></div><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{metrics.map(({title,value,detail,icon:Icon,href})=><Link key={href} href={href} className={`${card} group flex min-w-0 flex-col gap-3 p-4 transition hover:border-primary-hover hover:shadow-md sm:p-5`}><div className="flex items-center justify-between gap-2"><div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent"><Icon aria-hidden="true" className="size-5"/></div><ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted group-hover:text-foreground"/></div><p className="break-words text-2xl font-bold tabular-nums sm:text-3xl">{number.format(value)}</p><div><h3 className="break-words text-sm font-semibold">{title}</h3><p className="mt-1 text-xs leading-relaxed text-muted">{detail}</p></div></Link>)}</div></section>

    {user.role === 'ADMIN' && <Link href="/admin" className="group flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-secondary p-5 text-white shadow-sm transition hover:bg-secondary-hover sm:p-6"><div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><ShieldCheck className="size-6"/></div><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wide text-primary">Administración</p><h2 className="mt-1 text-lg font-bold">Panel administrativo</h2><p className="mt-1 text-sm text-gray-300">Gestiona UniMarket, sus operaciones y contenido.</p></div><span className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Abrir panel <ArrowRight className="size-4"/></span></Link>}
    <div className="space-y-8">{groups.map(group=><ModuleGroup key={group.title} group={group}/>)}</div>
    <section className={`${card} flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6`}><div><h2 className="font-bold">Tu sesión</h2><p className="mt-1 text-sm text-muted">Cierra sesión cuando termines de usar UniMarket.</p></div><LogoutButton/></section>
  </div>;
}

function Loading() {
  return <div role="status" className="space-y-6"><span className="sr-only">Cargando tu cuenta…</span><div className="h-72 rounded-3xl bg-secondary/10 motion-safe:animate-pulse"/><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[0,1,2,3].map(i=><div key={i} className="h-36 rounded-2xl bg-border motion-safe:animate-pulse"/>)}</div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[0,1,2].map(i=><div key={i} className="h-44 rounded-2xl bg-border motion-safe:animate-pulse"/>)}</div></div>;
}

export default function AccountPage() {
  return <section className="min-h-[60vh] bg-background py-8 sm:py-10"><Container><Suspense fallback={<Loading/>}><AccountContent/></Suspense></Container></section>;
}
