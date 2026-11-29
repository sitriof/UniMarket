'use client';
import { useRef,useState,useTransition,type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search,SlidersHorizontal,RotateCcw,ChevronDown } from 'lucide-react';
import { knowledgeAreas } from './areas';
import { catalogueUrl,defaults,invalidRange,parseFilters,type Filters } from './catalogue-model';
const field='w-full min-w-0 rounded-xl border border-input-border bg-surface px-3 py-3 text-sm focus:ring-2 focus:ring-primary';
export function CatalogueFilters({filters}:{filters:Filters}){
 const router=useRouter();const [pending,startTransition]=useTransition();const [expanded,setExpanded]=useState(false);const [error,setError]=useState('');const form=useRef<HTMLFormElement>(null);
 const count=[filters.area,filters.modality,filters.min,filters.max,filters.available,filters.servicio].filter(Boolean).length;
 const formKey=catalogueUrl({...filters,page:1});
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const data=new FormData(e.currentTarget);const next=parseFilters(Object.fromEntries([...data].map(([k,v])=>[k,String(v)])));if(invalidRange(next)){setError('El precio mínimo no puede superar el máximo.');return;}setError('');startTransition(()=>router.push(catalogueUrl(next),{scroll:false}));}
 function clear(){setError('');form.current?.reset();startTransition(()=>router.push(catalogueUrl(defaults),{scroll:false}));}
 return <aside className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm lg:p-5">
  <div className="mb-4 flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-bold"><SlidersHorizontal className="size-5"/> Encuentra tu tutoría</h2><button type="button" onClick={clear} disabled={pending} className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-foreground"><RotateCcw className="size-4"/> Limpiar</button></div>
  <form key={formKey} ref={form} onSubmit={submit} className="space-y-4" aria-busy={pending}>
   {filters.servicio&&<><input type="hidden" name="servicio" value={filters.servicio}/><div className="rounded-lg bg-accent p-3 text-xs">Estás viendo una tutoría específica. <Link href={catalogueUrl({...filters,servicio:'',page:1})} scroll={false} className="font-bold underline">Ver todas</Link></div></>}
   <label className="block space-y-1.5 text-sm font-semibold">Buscar<div className="relative"><Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted"/><input name="q" defaultValue={filters.q} maxLength={120} placeholder="Materia, tema o tutor" className={`${field} pl-9`}/></div></label>
   <button type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)} className="flex w-full items-center justify-between rounded-xl border border-border bg-background px-3 py-3 text-sm font-semibold lg:hidden">Más filtros {count>0&&`(${count})`}<ChevronDown className={`size-4 transition ${expanded?'rotate-180':''}`}/></button>
   <div className={`${expanded?'block':'hidden'} space-y-4 lg:block`}>
    <label className="block space-y-1.5 text-sm font-semibold">Área de conocimiento<select name="area" defaultValue={filters.area} className={field}><option value="">Todas las áreas</option>{knowledgeAreas.map(a=><option key={a} value={a}>{a}</option>)}</select></label>
    <fieldset className="space-y-2"><legend className="text-sm font-semibold">Modalidad</legend>{[{value:'',label:'Cualquiera'},{value:'VIRTUAL',label:'Virtual (incluye mixta)'},{value:'PRESENCIAL',label:'Presencial (incluye mixta)'},{value:'MIXTA',label:'Solo mixta'}].map(o=><label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm has-checked:border-primary-hover has-checked:bg-accent"><input type="radio" name="modality" value={o.value} defaultChecked={filters.modality===o.value} className="size-4 accent-primary-hover"/>{o.label}</label>)}</fieldset>
    <fieldset className="space-y-2"><legend className="text-sm font-semibold">Tarifa por hora · COP</legend><div className="grid grid-cols-2 gap-2"><label className="min-w-0 space-y-1 text-xs text-muted">Desde<input type="number" name="min" min={0} max={1000000} step={1} defaultValue={filters.min} placeholder="Mínimo" className={field}/></label><label className="min-w-0 space-y-1 text-xs text-muted">Hasta<input type="number" name="max" min={0} max={1000000} step={1} defaultValue={filters.max} placeholder="Máximo" className={field}/></label></div></fieldset>
    <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-background p-3"><input name="available" value="1" type="checkbox" defaultChecked={filters.available} className="mt-0.5 size-4 accent-primary-hover"/><span className="text-sm font-semibold">Con horarios disponibles<span className="mt-1 block text-xs font-normal text-muted">Mostrar servicios con franjas reservables.</span></span></label>
    <label className="block space-y-1.5 text-sm font-semibold">Ordenar por<select name="sort" defaultValue={filters.sort} className={field}><option value="recent">Más recientes</option><option value="price-asc">Menor tarifa</option><option value="price-desc">Mayor tarifa</option><option value="title">Nombre A–Z</option></select></label>
   </div>
   {error&&<p role="alert" className="text-sm text-error">{error}</p>}
   <button type="submit" disabled={pending} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 font-bold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"><Search className="size-4"/>{pending?'Buscando…':'Aplicar filtros'}</button>
   <p className="text-xs leading-relaxed text-muted" role="status">{pending?'Actualizando resultados…':'Ajusta los filtros para encontrar apoyo académico.'}</p>
  </form>
 </aside>;
}
