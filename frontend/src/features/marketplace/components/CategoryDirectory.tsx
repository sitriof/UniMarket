'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpen, Calculator, Cpu, Laptop, LayoutGrid, NotebookPen, PencilRuler, Package, PackageSearch, Search, Store, X, type LucideIcon } from 'lucide-react';
import type { CategoryIcon } from '../types/marketplace';
import { categoryHref, categoryTotals, featuredCategories, filterCategories, type CategorySummary, type CategorySort } from '../utils/category-display';

const icons: Record<CategoryIcon, LucideIcon> = {
  'book-open': BookOpen, laptop: Laptop, calculator: Calculator, 'notebook-pen': NotebookPen,
  'pencil-ruler': PencilRuler, cpu: Cpu, 'layout-grid': LayoutGrid,
};
const countLabel = (n: number) => `${n} ${n === 1 ? 'producto disponible' : 'productos disponibles'}`;

function DirectoryCard({ category }: { category: CategorySummary }) {
  const Icon = icons[category.icon] ?? LayoutGrid;
  return <li className="min-w-0">
    <Link href={categoryHref(category.slug)} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition hover:border-primary-hover hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4">
      <div className="relative isolate flex min-h-28 items-center justify-between gap-3 overflow-hidden bg-accent p-5 sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-16 size-48 rounded-full border-[24px] border-primary/25"/>
        <div className="relative flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm transition-colors group-hover:bg-secondary group-hover:text-primary"><Icon aria-hidden="true" className="size-8" strokeWidth={1.6}/></div>
        <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-secondary transition-colors group-hover:bg-secondary group-hover:text-primary"><ArrowUpRight aria-hidden="true" className="size-5"/></span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="break-words text-lg font-bold leading-snug">{category.name}</h3>
        <p className="flex-1 break-words text-sm leading-relaxed text-muted">{category.description || 'Explora las publicaciones de esta categoría.'}</p>
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${category.availableCount ? 'bg-success-background text-success-foreground' : 'bg-background text-muted'}`}><Package aria-hidden="true" className="size-3.5"/>{category.availableCount ? countLabel(category.availableCount) : 'Sin productos disponibles'}</span>
        </div>
        <span className="inline-flex items-center gap-2 text-sm font-bold text-foreground group-hover:underline group-hover:underline-offset-4">Explorar categoría <ArrowRight aria-hidden="true" className="size-4"/></span>
      </div>
    </Link>
  </li>;
}

export function CategoryDirectory({ categories }: { categories: CategorySummary[] }) {
  const [query, setQuery] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<CategorySort>('name');
  const totals = categoryTotals(categories);
  const featured = featuredCategories(categories);
  const results = filterCategories(categories, query, onlyAvailable, sort);
  function reset() { setQuery(''); setOnlyAvailable(false); setSort('name'); }
  return <div className="space-y-7">
    <section aria-label="Resumen de categorías" className="grid gap-3 sm:grid-cols-3">
      {[{ label: 'Categorías activas', value: totals.categories, Icon: LayoutGrid }, { label: 'Categorías con oferta', value: totals.withOffer, Icon: Store }, { label: 'Publicaciones disponibles', value: totals.products, Icon: Package }].map(({ label, value, Icon }) => <article key={label} className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5"><div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-secondary"><Icon aria-hidden="true" className="size-6"/></div><div className="min-w-0"><p className="text-2xl font-bold tabular-nums">{value.toLocaleString('es-CO')}</p><p className="text-sm text-muted">{label}</p></div></article>)}
    </section>
    {featured.length > 0 && <section aria-labelledby="featured-categories" className="space-y-3">
      <div><p className="text-xs font-bold uppercase tracking-widest text-muted">Encuentra más opciones</p><h2 id="featured-categories" className="mt-1 text-xl font-bold sm:text-2xl">Categorías con mayor oferta</h2><p className="mt-1 text-sm text-muted">Según el número de publicaciones disponibles.</p></div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{featured.map(c => { const Icon = icons[c.icon] ?? LayoutGrid; return <li key={c.id} className="min-w-0"><Link href={categoryHref(c.slug)} className="group flex h-full items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm transition hover:border-primary-hover hover:bg-accent"><div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Icon aria-hidden="true" className="size-6"/></div><div className="min-w-0 flex-1"><p className="break-words font-bold">{c.name}</p><p className="text-xs text-muted">{countLabel(c.availableCount)}</p></div><ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-muted group-hover:text-foreground"/></Link></li>; })}</ul>
    </section>}
    <section aria-labelledby="all-categories" className="space-y-4">
      <header className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 id="all-categories" className="text-xl font-bold sm:text-2xl">Explora todas las categorías</h2><p className="mt-1 text-sm text-muted">Encuentra materiales, tecnología y recursos para tu semestre.</p></div>{(query || onlyAvailable || sort !== 'name') && <button type="button" onClick={reset} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-accent"><X className="size-4" aria-hidden="true"/> Limpiar filtros</button>}</div>
        <div className="grid items-end gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="min-w-0"><label htmlFor="category-search" className="mb-1.5 block text-sm font-semibold">Buscar categoría</label><div className="relative"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted"/><input id="category-search" type="search" maxLength={120} value={query} onChange={e => setQuery(e.target.value)} placeholder="Ej. libros, tecnología, apuntes…" className="min-h-12 w-full rounded-xl border border-input-border bg-background pl-10 pr-3 text-sm"/></div></div>
          <div><label htmlFor="category-sort" className="mb-1.5 block text-sm font-semibold">Ordenar por</label><select id="category-sort" value={sort} onChange={e => setSort(e.target.value === 'offer' ? 'offer' : 'name')} className="min-h-12 w-full rounded-xl border border-input-border bg-surface px-3 text-sm"><option value="name">Nombre A–Z</option><option value="offer">Mayor oferta disponible</option></select></div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><div role="group" aria-label="Disponibilidad de categorías" className="inline-flex flex-wrap gap-1 rounded-xl bg-background p-1">{[{ label: 'Todas', value: false }, { label: 'Con productos', value: true }].map(f => <button key={f.label} type="button" aria-pressed={onlyAvailable === f.value} onClick={() => setOnlyAvailable(f.value)} className={`min-h-10 rounded-lg px-4 text-sm font-semibold transition-colors ${onlyAvailable === f.value ? 'bg-secondary text-white' : 'text-muted hover:bg-accent'}`}>{f.label}</button>)}</div><p role="status" className="text-sm text-muted">{results.length} de {totals.categories} categorías</p></div>
      </header>
      {results.length ? <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{results.map(c => <DirectoryCard key={c.id} category={c}/>)}</ul> : <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-surface p-10 text-center"><div className="flex size-16 items-center justify-center rounded-full bg-accent"><PackageSearch className="size-8" aria-hidden="true"/></div><h3 className="text-lg font-bold">{categories.length ? 'No encontramos categorías' : 'Todavía no hay categorías activas'}</h3><p className="max-w-sm text-sm text-muted">{categories.length ? 'Prueba otras palabras o cambia los filtros.' : 'Vuelve más adelante para conocer las nuevas categorías de UniMarket.'}</p>{categories.length ? <button type="button" onClick={reset} className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Restablecer filtros</button> : <Link href="/productos" className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Explorar catálogo</Link>}</div>}
    </section>
  </div>;
}
