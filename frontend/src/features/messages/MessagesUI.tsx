'use client';

import { hardNavigate } from '@/lib/hard-navigation.client';

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Award, CalendarDays, Check, CheckCheck, ChevronDown, FileText, GraduationCap, Info, MessageCircle, Package, Search, Send, ShieldCheck, ShoppingBag, UserRound } from 'lucide-react';
import { Rating } from '@/features/reviews/Rating';
import { CaseForm } from '@/features/community/CaseForm';
import { formatCurrency } from '@/lib/formatters';
import { shoppingRequest, errorMessage } from '@/features/shopping/client';
import type { Entry, Msg, Person, Thread } from './types';

const base = '/mi-cuenta/mensajes';
const tz = 'America/Bogota';
const day = (v: string) => new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeZone: tz }).format(new Date(v));
const hour = (v: string) => new Intl.DateTimeFormat('es-CO', { timeStyle: 'short', timeZone: tz }).format(new Date(v));
const date = (v: string) => `${day(v)} · ${hour(v)}`;
const deliveryLabels = { PENDING: 'Por coordinar', COORDINATING: 'En coordinación', READY: 'Lista para entregar', DELIVERED: 'Entregado', CANCELLED: 'Cancelado' } as const;
const bookingLabels = { PENDING_PAYMENT: 'Pendiente de pago', CONFIRMED: 'Confirmada', COMPLETED: 'Completada', CANCELLED: 'Cancelada' } as const;
const btn = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 disabled:opacity-50';
const outline = `${btn} border border-border bg-surface hover:border-primary hover:bg-accent`;
const primary = `${btn} bg-primary text-primary-foreground hover:bg-primary-hover`;

function Face({ person, size = 'size-11' }: { person: Person; size?: string }) {
  const [failed, setFailed] = useState(false);
  const src = person.avatarKey ? `/api/v1/profiles/${person.id}/avatar?v=${encodeURIComponent(person.avatarKey)}` : null;
  const initials = person.name.trim().split(/\s+/).slice(0, 2).map(n => n[0] ?? '').join('').toUpperCase();
  return <span className={`relative flex ${size} shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent font-bold text-accent-foreground ring-1 ring-primary/20`}>
    {src && !failed ? <Image src={src} alt="" fill unoptimized sizes="80px" className="object-cover" onError={() => setFailed(true)}/> : initials || <UserRound className="size-5"/>}
  </span>;
}
function Photo({ src, title, digital }: { src: string | null; title: string; digital: boolean }) {
  const [failed, setFailed] = useState(false);
  return <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
    {src && !failed ? <Image src={src} alt={title} fill unoptimized sizes="56px" className="object-contain p-1" onError={() => setFailed(true)}/> : digital ? <FileText className="size-6 text-muted"/> : <Package className="size-6 text-muted"/>}
  </div>;
}
function Empty({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
  return <div className="flex min-h-48 flex-1 flex-col items-center justify-center gap-3 p-6 text-center"><span className="flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground"><MessageCircle className="size-8"/></span><p className="font-bold">{title}</p><p className="max-w-xs text-sm text-muted">{detail}</p>{children}</div>;
}
function Conversations({ selected }: { selected?: string }) {
  const [items, setItems] = useState<Entry[]>([]), [query, setQuery] = useState(''), [filter, setFilter] = useState<'all' | 'unread'>('all'), [error, setError] = useState(''), [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let active = true, busy = false;
    async function refresh() { if (busy || document.visibilityState !== 'visible') return; busy = true; try { const rows = await shoppingRequest<Entry[]>('messages'); if (active) { setItems(rows); setError(''); } } catch (e) { if (active) setError(errorMessage(e)); } finally { busy = false; if (active) setLoaded(true); } }
    void refresh(); const timer = setInterval(refresh, 5000); window.addEventListener('unimarket:messages', refresh); document.addEventListener('visibilitychange', refresh);
    return () => { active = false; clearInterval(timer); window.removeEventListener('unimarket:messages', refresh); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const filtered = items.filter(i => (filter === 'all' || i.unread > 0 || selected === `${i.orderId}/${i.sellerId}`) && normalize(`${i.name} ${i.products.join(' ')} ${i.last}`).includes(normalize(query.trim())));
  const count = items.reduce((n, i) => n + i.unread, 0);
  return <aside aria-label="Conversaciones" className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface">
    <div className="space-y-3 border-b border-border p-4"><div className="flex items-center justify-between gap-2"><h2 className="text-lg font-bold">Conversaciones</h2><span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold">{items.length}</span></div>
      <label className="relative block"><Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted"/><input aria-label="Buscar conversaciones" placeholder="Buscar persona o producto" value={query} onChange={e => setQuery(e.target.value)} className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-3 text-sm"/></label>
      <div className="flex gap-1 rounded-xl bg-background p-1">{([['all', 'Todas'], ['unread', `Sin leer${count ? ` (${count})` : ''}`]] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={`flex-1 rounded-lg px-2 py-2 text-xs font-semibold ${filter === id ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted hover:bg-accent'}`}>{label}</button>)}</div>
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">{error && <p role="alert" className="m-2 rounded-lg bg-error-background p-3 text-xs text-error-foreground">{error}</p>}
      {!loaded ? <p role="status" className="p-4 text-sm text-muted">Cargando conversaciones…</p> : !filtered.length ? <Empty title={items.length ? 'Sin coincidencias' : 'Aún no tienes conversaciones'} detail={items.length ? 'Prueba otra búsqueda o cambia el filtro.' : 'Tus conversaciones aparecen cuando se confirma el pago de una compra o tutoría.'}/> : filtered.map(i => {
        const key = `${i.orderId}/${i.sellerId}`, active = selected === key;
        return <Link key={key} href={`${base}/${key}`} scroll={false} aria-current={active ? 'page' : undefined} className={`relative mb-1 flex items-start gap-3 rounded-xl border px-3 py-3 transition ${active ? 'border-primary bg-accent' : 'border-transparent hover:border-border hover:bg-background'}`}>
          <Face key={`${i.person.id}/${i.person.avatarKey}`} person={i.person}/><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-1"><p className="truncate text-sm font-bold">{i.name}</p>{i.unread > 0 && <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-xs font-bold">{i.unread > 99 ? '99+' : i.unread}</span>}</div><p className="mt-0.5 flex items-center gap-1 text-xs text-muted">{i.kind === 'TUTORING' ? <GraduationCap className="size-3.5 shrink-0"/> : <ShoppingBag className="size-3.5 shrink-0"/>}<span className="truncate">{i.products.join(', ')}</span></p><p className={`mt-1 truncate text-xs ${i.unread ? 'font-semibold text-foreground' : 'text-muted'}`}>{i.last ? `${i.lastMine ? 'Tú: ' : ''}${i.last}` : 'Inicia la conversación'}</p><p className="mt-1 text-[11px] text-muted">{date(i.date)}</p></div>
        </Link>;
      })}
    </div>
  </aside>;
}
function Details({ thread, orderId }: { thread: Thread; orderId: string }) {
  const p = thread.person, o = thread.order;
  const destination = o.buyerView ? `/mi-cuenta/compras/${orderId}` : o.bookings.length ? '/mi-cuenta/tutorias' : '/mi-cuenta/ventas';
  return <div className="min-w-0 space-y-4 p-4">
    <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"><div className="relative h-16 overflow-hidden bg-secondary"><div aria-hidden className="absolute -right-7 -top-16 size-40 rounded-full border-[20px] border-primary/30"/></div><div className="relative -mt-8 space-y-3 px-4 pb-4"><div className="flex justify-center"><div className="rounded-full border-4 border-white"><Face key={`${p.id}/${p.avatarKey}`} person={p} size="size-16 text-xl"/></div></div><div className="text-center"><p className="wrap-anywhere font-bold">{p.name}</p><p className="mt-1 text-xs font-semibold text-muted">{thread.role}</p>{p.program && <p className="mt-2 wrap-anywhere text-sm">{p.program}</p>}{p.faculty && <p className="wrap-anywhere text-xs text-muted">{p.faculty}</p>}{p.memberSince && <p className="mt-2 text-xs text-muted">Miembro desde {new Date(p.memberSince).toLocaleDateString('es-CO', { month: 'long', year: 'numeric', timeZone: tz })}</p>}</div>{p.active ? <><div className="space-y-3 rounded-xl bg-background p-3">{p.ratings.map(r => <div key={r.role}><Rating average={r.average} count={r.count} label={r.role === 'SELLER' ? 'Reputación como vendedor' : 'Reputación como tutor'}/>{r.recognized && <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-bold text-amber-900"><Award className="size-4"/>{r.role === 'SELLER' ? 'Vendedor destacado' : 'Tutor destacado'}</span>}</div>)}</div><Link href={`/perfil/${p.id}`} className={`${outline} w-full`}>Ver perfil <ArrowRight className="size-4"/></Link></> : <p className="text-center text-xs text-muted">Perfil no disponible</p>}</div></section>
    <section className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-sm"><h3 className="flex items-center gap-2 font-bold"><ShoppingBag className="size-5 text-muted"/> {o.bookings.length ? 'Reserva relacionada' : 'Compra relacionada'}</h3><span className="inline-flex items-center gap-1 rounded-full bg-success-background px-2.5 py-1 text-xs font-bold text-success-foreground"><ShieldCheck className="size-4"/> Pago aprobado</span><p className="text-xs text-muted">{date(o.createdAt)} · {o.status === 'COMPLETED' ? 'Pedido completado' : 'Pedido confirmado'}</p><details className="text-xs text-muted"><summary className="cursor-pointer font-semibold">Referencia del pedido</summary><p className="mt-1 break-all">{o.reference}</p></details>
      {o.lines.map(l => <article key={l.id} className="space-y-2 border-t border-border pt-3"><div className="flex gap-2"><Photo key={l.image ?? l.id} src={l.image} title={l.title} digital={l.type === 'DIGITAL'}/><div className="min-w-0 flex-1"><p className="wrap-anywhere text-sm font-semibold">{l.title}</p><p className="text-xs text-muted">{l.type === 'DIGITAL' ? 'Recurso digital' : 'Producto físico'} · {l.quantity} × {formatCurrency(l.unitPrice)}</p><p className="mt-1 text-sm font-bold">{formatCurrency(l.subtotal)}</p></div></div><span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${l.status === 'DELIVERED' ? 'bg-success-background text-success-foreground' : 'bg-accent text-accent-foreground'}`}>{l.type === 'DIGITAL' && l.status === 'PENDING' ? 'Descarga disponible' : l.type === 'DIGITAL' && l.status === 'DELIVERED' ? 'Descarga iniciada' : deliveryLabels[l.status]}</span></article>)}
      {o.bookings.map(b => <article key={b.id} className="space-y-2 border-t border-border pt-3"><div className="flex gap-2"><span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent"><GraduationCap className="size-6"/></span><div className="min-w-0"><p className="wrap-anywhere text-sm font-semibold">{b.title}</p><p className="text-xs text-muted">{b.modality === 'VIRTUAL' ? 'Virtual' : b.modality === 'PRESENCIAL' ? 'Presencial' : 'Mixta'}</p><p className="mt-1 text-sm font-bold">{formatCurrency(b.amount)}</p></div></div><p className="flex items-start gap-1 text-xs text-muted"><CalendarDays className="size-4 shrink-0"/>{day(b.startsAt)} · {hour(b.startsAt)} – {day(b.endsAt) === day(b.startsAt) ? hour(b.endsAt) : date(b.endsAt)}</p><span className="inline-flex rounded-full bg-accent px-2 py-1 text-xs font-semibold">{bookingLabels[b.status]}</span></article>)}
      <div className="space-y-2 border-t border-border pt-3"><div className="flex justify-between gap-2 text-xs"><span className="text-muted">Subtotal de esta conversación</span><strong>{formatCurrency(o.subtotal)}</strong></div>{o.buyerView && o.total !== null && <div className="rounded-xl bg-background p-3 text-xs"><p className="mb-2 font-semibold text-muted">Pedido completo (todos los vendedores)</p>{!!o.discount && <p>Descuento{o.coupon ? ` (${o.coupon})` : ''}: −{formatCurrency(o.discount)}</p>}{o.fee !== null && <p>Procesamiento: {formatCurrency(o.fee)}</p>}<div className="mt-1 flex justify-between gap-2 font-bold"><span>Total pagado</span><span>{formatCurrency(o.total)}</span></div></div>}<Link href={destination} className={`${primary} w-full`}>{o.buyerView ? 'Ver pedido' : o.bookings.length ? 'Ver mis tutorías' : 'Ver mis ventas'} <ArrowRight className="size-4"/></Link></div>
    </section>
    {p.active && <CaseForm kind="USER" targetId={p.id}/>}
    <Link href="/mi-cuenta/soporte" className={`${outline} w-full`}>Centro de soporte</Link>
  </div>;
}
function mergeMessages(older: Msg[], newer: Msg[]) {
  const map = new Map(older.map(m => [m.id, m]));
  for (const m of newer) { const old = map.get(m.id); map.set(m.id, { ...m, readAt: m.readAt ?? old?.readAt ?? null }); }
  return [...map.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}
async function readThread(path: string, signal?: AbortSignal): Promise<Thread> {
  const r = await fetch(`/api/v1/${path}`, { cache: 'no-store', credentials: 'same-origin', signal });
  if (r.status === 401) { hardNavigate('/iniciar-sesion'); throw new Error('Debes iniciar sesión.'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(data.message || 'No se pudo consultar la conversación.'); Object.assign(e, { status: r.status }); throw e; }
  return data.data as Thread;
}
// Keep the inbox mounted while only the selected conversation changes.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function Workspace() {
  const pathname = usePathname();
  const parts = pathname?.startsWith(base + '/') ? pathname.slice(base.length + 1).replace(/\/$/, '').split('/') : [];
  const selected = parts.length === 2 && parts.every(p => uuid.test(p)) ? `${parts[0]}/${parts[1]}` : undefined;
  const invalid = parts.length > 0 && !selected;
  return <div className="grid h-[min(75dvh,720px)] min-h-[450px] min-w-0 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-border bg-surface shadow-sm lg:h-[720px] lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_300px]">
    <div className={`${selected ? 'hidden lg:flex' : 'flex'} min-h-0 min-w-0 flex-col lg:border-r lg:border-border`}><Conversations selected={selected}/></div>
    {selected ? <Chat key={selected} orderId={parts[0]} sellerId={parts[1]}/> : <>
      <div className="hidden min-h-0 min-w-0 flex-col bg-background/70 lg:flex"><Empty title={invalid ? 'Conversación no disponible' : 'Selecciona una conversación'} detail={invalid ? 'Selecciona otra conversación en la bandeja.' : 'Coordina tus compras, ventas y tutorías con otros miembros de UniMarket.'}><Link href="/productos" className={outline}>Explorar marketplace <ArrowRight className="size-4"/></Link></Empty></div>
      <aside className="hidden min-h-0 min-w-0 flex-col border-l border-border bg-background/60 xl:flex"><h2 className="shrink-0 border-b border-border bg-surface px-4 py-5 font-bold">Información de la compra</h2><Empty title="Información" detail="Los detalles de tu transacción aparecerán aquí."/></aside>
    </>}
  </div>;
}
function Chat({ orderId, sellerId }: { orderId: string; sellerId: string }) {
  const path = `messages/${orderId}/${sellerId}`;
  const [thread, setThread] = useState<Thread | null>(null), [messages, setMessages] = useState<Msg[]>([]), [more, setMore] = useState(false), [text, setText] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [loaded, setLoaded] = useState(false), [detailsOpen, setDetailsOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null), lock = useRef(false), pending = useRef<Promise<void> | null>(null), mounted = useRef(false), controller = useRef<AbortController | null>(null), history = useRef(false), follow = useRef(true), prepend = useRef<{ height: number; top: number } | null>(null);
  const refreshRef = useRef<() => Promise<void>>(async () => {});
  const messageKey = messages.map(m => m.id).join(',');
  useEffect(() => {
    mounted.current = true; history.current = false; follow.current = true;
    let active = true;
    async function mark(rows: Msg[]) { const ids = rows.filter(m => !m.mine && !m.readAt).map(m => m.id); if (active && ids.length && document.visibilityState === 'visible') { await shoppingRequest(path, 'POST', { action: 'read', ids }); if (active) window.dispatchEvent(new Event('unimarket:messages')); } }
    function refresh(): Promise<void> {
      if (!active || document.visibilityState !== 'visible') return Promise.resolve();
      if (pending.current) return pending.current;
      const abort = new AbortController(); controller.current = abort;
      const task = (async () => { try {
        const r = await readThread(path, abort.signal); if (!active) return;
        setThread(r); setError(''); setMessages(old => history.current ? mergeMessages(old, r.messages) : r.messages); if (!history.current) setMore(r.hasMore);
        await mark(r.messages);
      } catch (e) { if (active && !abort.signal.aborted) { setError(errorMessage(e)); if (typeof e === 'object' && e !== null && 'status' in e && (e.status === 403 || e.status === 404)) { setThread(null); setMessages([]); setMore(false); history.current = false; } } }
      finally { if (active) setLoaded(true); if (controller.current === abort) { pending.current = null; controller.current = null; } } })();
      pending.current = task; return task;
    }
    refreshRef.current = refresh; void refresh(); const timer = setInterval(refresh, 5000); document.addEventListener('visibilitychange', refresh); window.addEventListener('focus', refresh);
    return () => { active = false; mounted.current = false; controller.current?.abort(); controller.current = null; pending.current = null; clearInterval(timer); document.removeEventListener('visibilitychange', refresh); window.removeEventListener('focus', refresh); };
  }, [path]);
  useLayoutEffect(() => { const el = list.current; if (!el) return; if (prepend.current) { el.scrollTop = prepend.current.top + el.scrollHeight - prepend.current.height; prepend.current = null; } else if (follow.current) el.scrollTop = el.scrollHeight; }, [messageKey, loaded]);
  async function older() {
    if (lock.current || !messages.length || !more) return; lock.current = true; setBusy(true);
    try { await pending.current; const r = await readThread(`${path}?before=${encodeURIComponent(messages[0].id)}`); if (!mounted.current) return;
      if (list.current) prepend.current = { height: list.current.scrollHeight, top: list.current.scrollTop };
      history.current = true; follow.current = false; setMessages(old => mergeMessages(r.messages, old)); setMore(r.hasMore);
      const ids = r.messages.filter(m => !m.mine && !m.readAt).map(m => m.id); if (ids.length && document.visibilityState === 'visible') { await shoppingRequest(path, 'POST', { action: 'read', ids }); window.dispatchEvent(new Event('unimarket:messages')); }
    } catch (e) { if (mounted.current) setError(errorMessage(e)); } finally { lock.current = false; if (mounted.current) setBusy(false); }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const content = text.trim(); if (lock.current || !thread || !content) return; lock.current = true; setBusy(true);
    try { await shoppingRequest(path, 'POST', { action: 'send', content }); if (!mounted.current) return; setText(''); follow.current = true; await pending.current; await refreshRef.current(); window.dispatchEvent(new Event('unimarket:messages')); }
    catch (e) { if (mounted.current) setError(errorMessage(e)); } finally { lock.current = false; if (mounted.current) setBusy(false); }
  }
  return <>
    <section aria-label="Conversación" className="flex h-full min-h-0 min-w-0 flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-border bg-surface p-3 sm:p-4"><Link href={base} scroll={false} aria-label="Volver a conversaciones" className={`${outline} px-2 lg:hidden`}><ArrowLeft className="size-5"/></Link>{thread ? <Face key={`${thread.person.id}/${thread.person.avatarKey}`} person={thread.person} size="size-12"/> : <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent"><MessageCircle className="size-6"/></span>}
        <div className="min-w-0 flex-1"><h2 className="truncate font-bold">{thread?.name || 'Conversación'}</h2><p className="truncate text-xs text-muted">{thread ? `${thread.role} · ${thread.order.bookings.length ? 'Tutoría' : 'Compra de productos'}` : 'Mensajes UniMarket'}</p></div>
        {thread && <button type="button" aria-expanded={detailsOpen} onClick={() => setDetailsOpen(v => !v)} className={`${outline} xl:hidden`}><Info className="size-4"/><span className="hidden sm:inline">Información</span><ChevronDown className={`size-4 ${detailsOpen ? 'rotate-180' : ''}`}/></button>}
      </header>
      {detailsOpen && thread && <div className="max-h-[45%] shrink-0 overflow-y-auto overscroll-contain border-b border-border bg-background xl:hidden"><Details thread={thread} orderId={orderId}/></div>}
      {error && <p role="alert" className="shrink-0 bg-error-background px-4 py-2 text-xs text-error-foreground">{error}</p>}
      <div ref={list} onScroll={() => { const el = list.current; if (el) follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 90; }} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[#f6f7f9] p-3 sm:p-5" style={{ backgroundImage: 'radial-gradient(#e5e7eb 0.8px, transparent 0.8px)', backgroundSize: '18px 18px' }}>
        {!loaded ? <Empty title="Cargando conversación" detail="Consultando tus mensajes…"/> : !thread ? <Empty title="Conversación no disponible" detail="Vuelve a tus mensajes para seleccionar otra conversación."><Link href={base} scroll={false} className={outline}>Mis conversaciones</Link></Empty> : <>
          <div className="mx-auto flex w-fit max-w-full items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-xs text-muted"><ShieldCheck className="size-4 shrink-0 text-success"/> Conversación vinculada a un pago aprobado</div>
          {more && <div className="text-center"><button type="button" onClick={older} disabled={busy} className={outline}>Ver mensajes anteriores</button></div>}
          {!messages.length ? <Empty title="Inicia la conversación" detail="Envía un mensaje para coordinar los detalles de tu compra o tutoría."/> : messages.map((m, index) => <div key={m.id} className="space-y-2">{(index === 0 || day(messages[index - 1].createdAt) !== day(m.createdAt)) && <p className="my-3 text-center"><span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted shadow-sm">{day(m.createdAt)}</span></p>}<div className={`flex items-end gap-2 ${m.mine ? 'justify-end' : 'justify-start'}`}>{!m.mine && <Face key={`${thread.person.id}/${thread.person.avatarKey}`} person={thread.person} size="size-7 text-[10px]"/>}<div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm sm:max-w-[78%] ${m.mine ? 'rounded-br-sm bg-accent text-accent-foreground' : 'rounded-bl-sm border border-border bg-surface text-foreground'}`}><p className="whitespace-pre-wrap wrap-anywhere leading-relaxed">{m.content}</p><div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-muted"><time dateTime={m.createdAt}>{hour(m.createdAt)}</time>{m.mine && (m.readAt ? <CheckCheck aria-label="Leído" className="size-4 text-info"/> : <Check aria-label="Enviado" className="size-4"/>)}</div></div></div></div>)}
        </>}
      </div>
      <form onSubmit={submit} className="shrink-0 space-y-2 border-t border-border bg-surface p-3 sm:p-4"><div className="flex items-end gap-2"><textarea aria-label="Escribe un mensaje" value={text} disabled={!thread || busy} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} maxLength={2000} rows={2} placeholder="Escribe un mensaje…" className="min-w-0 flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-primary focus:bg-surface"/><button type="submit" aria-label="Enviar mensaje" disabled={busy || !thread || !text.trim()} className={`${primary} size-11 shrink-0 px-0 sm:w-auto sm:px-4`}><Send className="size-5"/><span className="hidden sm:inline">Enviar</span></button></div><div className="flex justify-between gap-2 text-[11px] text-muted"><span>Conserva tus códigos de entrega en privado.</span><span className="shrink-0 tabular-nums">{text.length}/2000</span></div></form>
    </section>
    <aside aria-label="Información de la transacción" className="hidden min-h-0 min-w-0 flex-col border-l border-border bg-background/60 xl:flex"><h2 className="shrink-0 border-b border-border bg-surface px-4 py-5 font-bold">Información de la compra</h2><div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{thread ? <Details thread={thread} orderId={orderId}/> : <Empty title="Información" detail="Los detalles de tu transacción aparecerán aquí."/>}</div></aside>
  </>;
}
