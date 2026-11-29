import Link from 'next/link';
import { CommerceView } from '@/features/analytics/CommerceView';
import { ArrowLeft, ArrowRight, BookOpen, Calculator, Cpu, Laptop, LayoutGrid, List, NotebookPen, PencilRuler, PackageSearch, X } from 'lucide-react';
import { getAcademicPrograms,getAcademicSubjects,getCategories,getProducts } from '../services/marketplace.service';
import { parseCatalogParams,type CatalogSearchParams } from '../utils/catalog-params';
import { catalogUrl,filterChips,pageInfo,parsePage,parseView,withoutFilter } from '../utils/catalog-display';
import { catalogCardDetails } from '../services/catalog-cards';
import { CatalogFilters,CatalogSearch } from './CatalogFilters';
import { CatalogSort } from './CatalogSort';
import { CatalogProductCard } from './CatalogProductCard';
import type {CategoryIcon} from '../types/marketplace';
const icons={ 'book-open':BookOpen,laptop:Laptop,calculator:Calculator,'notebook-pen':NotebookPen,'pencil-ruler':PencilRuler,cpu:Cpu,'layout-grid':LayoutGrid } satisfies Record<CategoryIcon,typeof LayoutGrid>;
const navButton='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:bg-accent';

export async function CatalogContent({searchParams}:{searchParams:Promise<CatalogSearchParams>}){
 const params=await searchParams,{filters,errors}=await parseCatalogParams(params),view=parseView(params.vista);
 const [categories,programs,subjects,products]=await Promise.all([getCategories(),getAcademicPrograms(),getAcademicSubjects(),errors.length?Promise.resolve([]):getProducts(filters)]);
 const paging=pageInfo(products.length,parsePage(params.pagina));
 const pageProducts=products.slice(paging.offset,paging.end);
 const details=await catalogCardDetails(pageProducts.map(p=>p.id));
 const categoryById=new Map(categories.map(c=>[c.id,c.name]));
 const chips=filterChips(filters,categories);
 const selected=categories.find(c=>c.slug===filters.category);
 const key=JSON.stringify({filters,errors});
 return <div className="space-y-5">
  {!errors.length && <CommerceView kind="catalog" items={pageProducts.filter(p=>details.has(p.id)).map(p=>({item_id:p.id,price:p.price,item_category:p.type}))} searchKey={filters.query} resultCount={products.length}/>}
  <CatalogSearch key={key} filters={filters} view={view}/>
  <section aria-label="Explorar por categoría" className="rounded-2xl border border-border bg-surface p-4 shadow-sm"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Explora por categoría</h2><Link href="/categorias" className="text-sm font-semibold text-muted hover:text-foreground">Ver categorías <ArrowRight className="ml-1 inline size-4"/></Link></div><div className="flex flex-wrap gap-2">{[{slug:'',name:'Todas',icon:'layout-grid' as const},...categories].map(c=>{const Icon=icons[c.icon];const active=(filters.category??'')===c.slug;return <Link key={c.slug} scroll={false} href={catalogUrl({...filters,category:c.slug||undefined},view)} aria-current={active?'true':undefined} className={'inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition '+(active?'border-primary-hover bg-primary text-primary-foreground':'border-border bg-background hover:border-primary-hover hover:bg-accent')}><Icon className="size-4 shrink-0"/>{c.name}</Link>;})}</div></section>
  <div className="grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)]">
   <CatalogFilters categories={categories} programs={programs} subjects={subjects} filters={filters} errors={errors} view={view}/>
   <section aria-labelledby="catalog-results-heading" className="min-w-0 space-y-4">
    <header className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-widest text-muted">Marketplace universitario</p><h2 id="catalog-results-heading" className="mt-1 text-xl font-bold sm:text-2xl">{selected?.name??'Todos los productos'}</h2>{!errors.length&&<p role="status" className="mt-1 text-sm text-muted">{products.length} {products.length===1?'producto encontrado':'productos encontrados'}{products.length>0&&` · Mostrando ${paging.start}–${paging.end}`}</p>}</div>{chips.length>0&&<Link href={catalogUrl({},view)} scroll={false} className="text-sm font-semibold text-muted hover:text-foreground">Limpiar filtros</Link>}</div>
    {!!chips.length&&<div aria-label="Filtros aplicados" className="flex flex-wrap gap-2">{chips.map(c=><Link key={c.key} scroll={false} href={catalogUrl(withoutFilter(filters,c.key),view)} aria-label={`Quitar filtro: ${c.label}`} className="inline-flex max-w-full items-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold hover:bg-primary"><span className="wrap-anywhere">{c.label}</span><X className="size-3.5 shrink-0"/></Link>)}</div>}
    {!errors.length&&<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><CatalogSort filters={filters} view={view}/><nav aria-label="Vista de productos" className="inline-flex gap-1 rounded-xl bg-background p-1">{([{id:'grid',label:'Cuadrícula',Icon:LayoutGrid},{id:'list',label:'Lista',Icon:List}] as const).map(({id,label,Icon})=><Link key={id} title={label} aria-label={`Vista de ${label.toLowerCase()}`} aria-current={view===id?'true':undefined} href={catalogUrl(filters,id,paging.page)} scroll={false} className={'inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold '+(view===id?'bg-secondary text-white':'text-muted hover:bg-accent')}><Icon className="size-4"/><span className="hidden sm:inline">{label}</span></Link>)}</nav></div>}</header>
    {errors.length>0?<div role="alert" className="rounded-2xl border border-border bg-surface p-8 text-center"><h3 className="font-bold">Revisa los filtros seleccionados</h3><p className="mt-2 text-sm text-muted">{errors.join(' ')}</p><Link scroll={false} href={catalogUrl({},view)} className="mt-4 inline-flex rounded-xl bg-primary px-4 py-3 text-sm font-semibold">Limpiar filtros</Link></div>:!pageProducts.length?<div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-surface p-10 text-center"><PackageSearch className="size-12 text-muted"/><h3 className="text-lg font-bold">No encontramos productos</h3><p className="text-sm text-muted">Prueba con otra búsqueda, cambia la categoría o ajusta los filtros.</p><Link href={catalogUrl({},view)} scroll={false} className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold">Explorar todos los productos</Link></div>:<>
      <ul className={'grid gap-4 '+(view==='grid'?'min-[400px]:grid-cols-2 xl:grid-cols-3':'grid-cols-1')}>{pageProducts.map(p=>{const d=details.get(p.id);return d?<li key={p.id} className="min-w-0"><CatalogProductCard product={p} details={d} category={categoryById.get(p.categoryId)??'Otros'} view={view}/></li>:null;})}</ul>
      {details.size<pageProducts.length&&<p className="rounded-xl border border-border bg-surface p-3 text-sm text-muted">Algunas publicaciones cambiaron de disponibilidad durante la consulta. Actualiza los resultados.</p>}
      {paging.pages>1&&<nav aria-label="Paginación del catálogo" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4"><p className="text-sm text-muted">Página <strong className="text-foreground">{paging.page}</strong> de {paging.pages}</p><div className="flex flex-wrap gap-2">{paging.page>1&&<Link scroll={false} className={navButton} href={catalogUrl(filters,view,paging.page-1)}><ArrowLeft className="size-4"/>Anterior</Link>}{paging.page<paging.pages&&<Link scroll={false} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold hover:bg-primary-hover" href={catalogUrl(filters,view,paging.page+1)}>Siguiente<ArrowRight className="size-4"/></Link>}</div></nav>}
    </>}
   </section>
  </div>
 </div>;
}
