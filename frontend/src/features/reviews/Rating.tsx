import { Star, ShieldCheck, MessageSquare } from 'lucide-react';

export function Stars({ value, size = 'size-4' }: { value: number; size?: string }) {
  return <span className="inline-flex shrink-0 items-center gap-0.5" aria-hidden="true">
    {[1, 2, 3, 4, 5].map(n => {
      const fill = Math.min(100, Math.max(0, (value - n + 1) * 100));
      return <span key={n} className={`relative inline-block ${size}`}>
        <Star className="size-full fill-gray-100 text-gray-400" strokeWidth={1.7}/>
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill}%` }}>
          <Star className={`${size} max-w-none fill-amber-400 text-amber-500`} strokeWidth={1.7}/>
        </span>
      </span>;
    })}
  </span>;
}
export function Rating({ average, count, label }: { average: number | null; count: number; label: string }) {
  const value = count ? Math.max(0, Math.min(5, average ?? 0)) : 0;
  const score = value.toLocaleString('es-CO', {minimumFractionDigits: 1, maximumFractionDigits: 1});
  return <div className="space-y-1 text-sm">
    <p className="text-xs font-semibold text-muted">{label}</p>
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="font-bold tabular-nums text-foreground" aria-label={`${score} de 5 estrellas`}>{score}<span className="text-xs font-normal text-muted">/5</span></span>
      <Stars value={value}/>
      <span className="text-xs text-muted">{count ? `${count} ${count === 1 ? 'valoración' : 'valoraciones'}` : 'Sin valoraciones'}</span>
    </div>
  </div>;
}
export function ReviewList({ rows }: { rows: { id: string; rating: number; comment: string | null; createdAt: Date }[] }) {
  return rows.length ? <div className="space-y-3">{rows.map(r => <article key={r.id} className="space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><Stars value={r.rating}/><span className="text-sm font-bold" aria-label={`${r.rating} de 5 estrellas`}>{r.rating}/5</span></div><span className="inline-flex items-center gap-1 rounded-full bg-success-background px-2.5 py-1 text-xs font-medium text-success-foreground"><ShieldCheck className="size-3.5"/> Operación verificada</span></div>
    {r.comment && <p className="whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed">{r.comment}</p>}
    <p className="text-xs text-muted">{r.createdAt.toLocaleDateString('es-CO', {timeZone: 'America/Bogota'})}</p>
  </article>)}</div> : <div className="rounded-xl border border-dashed border-border bg-background p-6 text-center"><MessageSquare className="mx-auto mb-2 size-7 text-muted"/><p className="font-semibold">Todavía no hay opiniones</p><p className="mt-1 text-sm text-muted">Las valoraciones verificadas aparecerán aquí.</p></div>;
}
