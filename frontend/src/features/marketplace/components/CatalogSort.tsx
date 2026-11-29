'use client';
import {useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {catalogUrl,type CatalogView} from '../utils/catalog-display';
import type {ProductFilters} from '../types/marketplace';
export function CatalogSort({filters,view}:{filters:ProductFilters;view:CatalogView}){
 const router=useRouter();const [pending,start]=useTransition();
 return <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-semibold">Ordenar <select aria-label="Ordenar productos" disabled={pending} value={filters.sortBy??'recent'} onChange={e=>{const v=e.target.value;const sortBy=v==='price-asc'||v==='price-desc'?v:'recent';start(()=>router.push(catalogUrl({...filters,sortBy},view),{scroll:false}));}} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm font-medium"><option value="recent">Más recientes</option><option value="price-asc">Menor precio</option><option value="price-desc">Mayor precio</option></select></label>;
}
