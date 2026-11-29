'use client';

import { useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, Package, FileText, LayoutGrid } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import type { Category, ProductFilters } from '../types/marketplace';
import { ACADEMIC_RESOURCE_LABELS, PRODUCT_CONDITION_LABELS } from '../constants/product.constants';
import { catalogUrl, formUrl, type CatalogView } from '../utils/catalog-display';

interface Props {
 categories:readonly Category[]; programs:readonly string[]; subjects:readonly string[];
 filters:ProductFilters; errors:readonly string[]; view:CatalogView;
}
const field='min-h-11 w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-primary-hover focus:ring-2 focus:ring-primary/30';
function Field({label,id,children}:{label:string;id:string;children:ReactNode}){return <div className="space-y-1.5"><label htmlFor={id} className="block text-sm font-semibold">{label}</label>{children}</div>;}
function Group({label,open,children}:{label:string;open:boolean;children:ReactNode}){return <details open={open||undefined} className="group border-t border-border pt-3"><summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold [&::-webkit-details-marker]:hidden">{label}<ChevronDown aria-hidden className="size-4 text-muted transition-transform group-open:rotate-180"/></summary><div className="space-y-4 pb-2 pt-2">{children}</div></details>;}
export function CatalogSearch({filters,view}:{filters:ProductFilters;view:CatalogView}){
 const router=useRouter();const [pending,start]=useTransition();
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const q=String(new FormData(e.currentTarget).get('q')??'').trim().slice(0,120);start(()=>router.push(catalogUrl({...filters,query:q},view),{scroll:false}));}
 return <form role="search" aria-label="Buscar en el catálogo" onSubmit={submit} className="flex min-w-0 items-center gap-2 rounded-2xl border border-border bg-surface p-2 shadow-sm focus-within:border-primary-hover"><Search aria-hidden className="ml-2 size-5 shrink-0 text-muted"/><label htmlFor="catalog-search" className="sr-only">Buscar productos y recursos</label><input id="catalog-search" name="q" type="search" maxLength={120} defaultValue={filters.query??''} placeholder="Busca guías, calculadoras, apuntes, materias…" className="min-h-11 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none"/><Button type="submit" disabled={pending} className="shrink-0">{pending?'Buscando…':'Buscar'}</Button></form>;
}
export function CatalogFilters(props:Props){
 const [expanded,setExpanded]=useState(props.errors.length>0);
 return <CatalogFilterFields key={JSON.stringify({filters:props.filters,errors:props.errors})} {...props} expanded={expanded} toggleExpanded={()=>setExpanded(x=>!x)}/>;
}
function CatalogFilterFields({categories,programs,subjects,filters,errors,view,expanded,toggleExpanded}:Props&{expanded:boolean;toggleExpanded:()=>void}){
 const router=useRouter();const [pending,start]=useTransition();const [type,setType]=useState<string>(filters.type??'');const [resource,setResource]=useState<string>(filters.resourceType??'');const [condition,setCondition]=useState<string>(filters.condition??'');
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const data=new FormData(e.currentTarget);start(()=>router.push(formUrl(data.entries(),view),{scroll:false}));}
 return <aside className="h-fit min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5" aria-labelledby="catalog-filters-heading">
  <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="catalog-filters-heading" className="flex items-center gap-2 text-lg font-bold"><span className="rounded-lg bg-accent p-2"><SlidersHorizontal className="size-5"/></span> Filtros</h2><button type="button" aria-controls="catalog-filter-form" aria-expanded={expanded} onClick={toggleExpanded} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border px-3 text-sm font-semibold lg:hidden">{expanded?'Ocultar':'Mostrar'}<ChevronDown className={'size-4 '+(expanded?'rotate-180':'')}/></button></div>
  <form id="catalog-filter-form" onSubmit={submit} aria-busy={pending} className={(expanded?'block':'hidden lg:block')+' mt-4 space-y-4'}>
   <input type="hidden" name="q" value={filters.query??''}/><input type="hidden" name="orden" value={filters.sortBy??'recent'}/>
   <fieldset className="space-y-2"><legend className="mb-2 text-sm font-bold">Tipo de producto</legend>{[{value:'',label:'Todos',Icon:LayoutGrid},{value:'physical',label:'Productos físicos',Icon:Package},{value:'digital',label:'Recursos digitales',Icon:FileText}].map(({value,label,Icon})=><label key={value} className={'flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium '+(type===value?'border-primary-hover bg-accent':'border-border hover:bg-background')}><input type="radio" name="tipo" value={value} checked={type===value} onChange={()=>{setType(value);if(value==='physical')setResource('');if(value==='digital')setCondition('');}} className="size-4 accent-secondary"/><Icon className="size-4 shrink-0 text-muted"/>{label}</label>)}</fieldset>
   <Field label="Categoría" id="catalog-category"><select id="catalog-category" name="categoria" defaultValue={filters.category??''} className={field}><option value="">Todas las categorías</option>{categories.map(c=><option key={c.id} value={c.slug}>{c.name}</option>)}</select></Field>
   <Group label="Rango de precios (COP)" open={true}><div className="grid grid-cols-2 gap-2"><Field label="Mínimo" id="catalog-min"><input id="catalog-min" name="precioMin" type="number" inputMode="numeric" min={0} max={100000000} step={1} defaultValue={filters.minPrice} placeholder="0" className={field}/></Field><Field label="Máximo" id="catalog-max"><input id="catalog-max" name="precioMax" type="number" inputMode="numeric" min={0} max={100000000} step={1} defaultValue={filters.maxPrice} placeholder="Sin límite" className={field}/></Field></div></Group>
   <Group label="Información académica" open={!!(filters.faculty||filters.program||filters.subject||filters.semester)}>
    <Field label="Facultad" id="catalog-faculty"><input id="catalog-faculty" name="facultad" defaultValue={filters.faculty??''} maxLength={120} placeholder="Todas las facultades" className={field}/></Field>
    <Field label="Carrera" id="catalog-program"><input id="catalog-program" name="programa" list="catalog-programs" defaultValue={filters.program??''} maxLength={120} placeholder="Todas las carreras" className={field}/><datalist id="catalog-programs">{programs.map(p=><option key={p} value={p}/>)}</datalist></Field>
    <Field label="Asignatura" id="catalog-subject"><input id="catalog-subject" name="asignatura" list="catalog-subjects" defaultValue={filters.subject??''} maxLength={150} placeholder="Todas las asignaturas" className={field}/><datalist id="catalog-subjects">{subjects.map(s=><option key={s} value={s}/>)}</datalist></Field>
    <Field label="Semestre recomendado" id="catalog-semester"><select id="catalog-semester" name="semestre" defaultValue={filters.semester??''} className={field}><option value="">Todos los semestres</option>{Array.from({length:12},(_,i)=>i+1).map(n=><option key={n} value={n}>Semestre {n}</option>)}</select></Field>
   </Group>
   <Group label="Características del producto" open={!!(filters.resourceType||filters.condition||errors.length||filters.type)}>
    {type!=='physical'&&<Field label="Tipo de recurso digital" id="catalog-resource"><select id="catalog-resource" name="recurso" value={resource} onChange={e=>{setResource(e.target.value);if(e.target.value)setCondition('');}} className={field}><option value="">Todos los recursos</option>{Object.entries(ACADEMIC_RESOURCE_LABELS).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><p className="text-xs text-muted">Solo recursos digitales.</p></Field>}
    {type!=='digital'&&<Field label="Condición física" id="catalog-condition"><select id="catalog-condition" name="condicion" value={condition} onChange={e=>{setCondition(e.target.value);if(e.target.value)setResource('');}} className={field}><option value="">Todas las condiciones</option>{Object.entries(PRODUCT_CONDITION_LABELS).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><p className="text-xs text-muted">Solo productos físicos.</p></Field>}
   </Group>
   {errors.length>0&&<div role="alert" className="rounded-xl bg-error-background p-3 text-sm text-error-foreground"><ul className="list-disc space-y-1 pl-4">{errors.map(e=><li key={e}>{e}</li>)}</ul></div>}
   <Button type="submit" disabled={pending} className="w-full">{pending?'Aplicando…':'Aplicar filtros'}</Button><Link scroll={false} href={catalogUrl({},view)} className="flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><RotateCcw className="size-4"/>Limpiar filtros</Link>
  </form>
 </aside>;
}
