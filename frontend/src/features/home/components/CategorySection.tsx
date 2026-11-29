import { ArrowRight, ArrowUpRight, BookOpen, Calculator, Cpu, Laptop, LayoutGrid, NotebookPen, PencilRuler, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { categoryDirectory } from '@/features/marketplace/services/category-directory';
import { categoryHref, categoryTotals, filterCategories } from '@/features/marketplace/utils/category-display';
import type { CategoryIcon } from '@/features/marketplace/types/marketplace';
const icons: Record<CategoryIcon, LucideIcon> = { 'book-open': BookOpen, laptop: Laptop, calculator: Calculator, 'notebook-pen': NotebookPen, 'pencil-ruler': PencilRuler, cpu: Cpu, 'layout-grid': LayoutGrid };
export async function CategorySection() {
  const all = await categoryDirectory();
  const totals = categoryTotals(all);
  const categories = filterCategories(all, '', false, 'offer').slice(0, 8);
  return <section aria-labelledby="categories-heading" className="py-7 sm:py-10"><Container>
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-muted">Encuentra lo que buscas</p><h2 id="categories-heading" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Explora por categoría</h2><p className="mt-2 text-sm text-muted">{totals.categories} categorías activas · {totals.products} publicaciones disponibles</p></div><Link href="/categorias" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:border-primary-hover hover:bg-accent">Ver todas <ArrowRight className="size-4"/></Link></div>
    {categories.length?<ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{categories.map(c=>{const Icon=icons[c.icon]??LayoutGrid;return <li key={c.id} className="min-w-0"><Link href={categoryHref(c.slug)} className="group relative flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm transition hover:border-primary-hover hover:shadow-md sm:p-5"><div className="flex items-center justify-between gap-2"><div className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent text-secondary transition group-hover:bg-primary"><Icon className="size-6"/></div><ArrowUpRight className="size-4 shrink-0 text-muted group-hover:text-foreground"/></div><h3 className="break-words text-sm font-bold sm:text-base">{c.name}</h3><p className="mt-auto text-xs text-muted">{c.availableCount} {c.availableCount===1?'producto disponible':'productos disponibles'}</p></Link></li>;})}</ul>:<p className="rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">Todavía no hay categorías activas.</p>}
  </Container></section>;
}
