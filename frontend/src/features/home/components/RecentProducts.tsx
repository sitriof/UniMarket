import { ArrowRight, PackageSearch } from 'lucide-react';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { CatalogProductCard } from '@/features/marketplace/components/CatalogProductCard';
import { catalogCardDetails } from '@/features/marketplace/services/catalog-cards';
import { getCategories, getRecentProducts } from '@/features/marketplace/services/marketplace.service';

export async function RecentProducts() {
  const [products,categories] = await Promise.all([getRecentProducts(8),getCategories()]);
  const details=await catalogCardDetails(products.map(p=>p.id));
  const categoryNames=new Map(categories.map(c=>[c.id,c.name]));
  const visible=products.filter(p=>details.has(p.id));
  return <section aria-labelledby="recent-products-heading" className="py-7 sm:py-10"><Container>
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-muted">Recién publicados</p><h2 id="recent-products-heading" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Descubre nuevas publicaciones</h2><p className="mt-2 text-sm text-muted">Productos y recursos académicos disponibles de nuestra comunidad.</p></div><Link href="/productos" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary-hover">Ver catálogo <ArrowRight className="size-4"/></Link></div>
    {visible.length?<ul className="grid gap-4 min-[440px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{visible.map(p=><li key={p.id} className="min-w-0"><CatalogProductCard product={p} details={details.get(p.id)!} category={categoryNames.get(p.categoryId)??'Otros'} view="grid"/></li>)}</ul>:<div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center"><PackageSearch className="mx-auto mb-3 size-10 text-muted"/><h3 className="font-bold">Todavía no hay productos disponibles</h3><p className="mt-2 text-sm text-muted">Vuelve pronto o comparte tus propios materiales.</p><Link href="/publicar" className="mt-4 inline-flex rounded-xl bg-primary px-4 py-3 text-sm font-semibold">Publicar un producto</Link></div>}
  </Container></section>;
}
