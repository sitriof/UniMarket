import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { getCategoryById, getRelatedProducts } from '../services/marketplace.service';
import { catalogCardDetails } from '../services/catalog-cards';
import type { Product } from '../types/marketplace';
import { CatalogProductCard } from './CatalogProductCard';

export async function RelatedProducts({product}:{readonly product:Product}){
  const [products,category]=await Promise.all([getRelatedProducts(product,4),getCategoryById(product.categoryId)]);
  if(!products.length)return null;
  const details=await catalogCardDetails(products.map(p=>p.id));
  if(!details.size)return null;
  return <section aria-labelledby="related-products-heading" className="space-y-5 border-t border-border pt-7"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-muted">Sigue explorando</p><h2 id="related-products-heading" className="mt-1 text-2xl font-bold">Productos relacionados</h2><p className="mt-1 text-sm text-muted">Más publicaciones de esta categoría.</p></div><Link href={category?`/productos?categoria=${encodeURIComponent(category.slug)}`:'/productos'} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold hover:bg-primary-hover">Ver más productos <ArrowRight className="size-4"/></Link></div><ul className="grid gap-4 min-[400px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map(p=>{const d=details.get(p.id);return d?<li key={p.id} className="min-w-0"><CatalogProductCard product={p} details={d} category={category?.name??'Otros'} view="grid"/></li>:null;})}</ul></section>;
}
