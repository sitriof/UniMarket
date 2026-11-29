import type { ProductFilters, Category } from '../types/marketplace';
import { ACADEMIC_RESOURCE_LABELS, PRODUCT_CONDITION_LABELS } from '../constants/product.constants';
export const PAGE_SIZE = 12;
export type CatalogView = 'grid' | 'list';
const fields = {query:'q',category:'categoria',type:'tipo',minPrice:'precioMin',maxPrice:'precioMax',faculty:'facultad',program:'programa',subject:'asignatura',semester:'semestre',resourceType:'recurso',condition:'condicion',sortBy:'orden'} as const satisfies Record<keyof ProductFilters,string>;
export type FilterKey = keyof typeof fields;
export function parsePage(raw:unknown){return typeof raw==='string'&&/^\d{1,15}$/.test(raw)?Math.max(1,Number(raw)):1;}
export function parseView(raw:unknown):CatalogView{return raw==='list'?'list':'grid';}
export function catalogParams(filters:ProductFilters,view:CatalogView='grid',page=1){
 const params=new URLSearchParams();
 for(const key of Object.keys(fields) as FilterKey[]){const v=filters[key];if(v!==undefined&&v!==''&&!(key==='sortBy'&&v==='recent'))params.set(fields[key],String(v));}
 if(view==='list')params.set('vista',view);
 if(page>1)params.set('pagina',String(page));
 return params;
}
export function catalogUrl(filters:ProductFilters,view:CatalogView='grid',page=1){return urlFromParams(catalogParams(filters,view,page));}
export function urlFromParams(params:URLSearchParams){return '/productos'+(params.size?'?'+params.toString():'');}
// Only the filter form's named fields are used; never build a URL from untrusted path data.
export function formUrl(entries:Iterable<[string,FormDataEntryValue]>,view:CatalogView){
 const params=new URLSearchParams();const allowed=new Set<string>(Object.values(fields));
 for(const [key,value] of entries)if(allowed.has(key)&&typeof value==='string'&&value.trim()&&!(key==='orden'&&value==='recent'))params.set(key,value.trim());
 if(view==='list')params.set('vista','list');
 return urlFromParams(params);
}
export function pageInfo(total:number,requested:number){const pages=Math.max(1,Math.ceil(total/PAGE_SIZE));const page=Math.min(pages,Math.max(1,requested));const offset=(page-1)*PAGE_SIZE;return {page,pages,offset,start:total?offset+1:0,end:Math.min(total,offset+PAGE_SIZE)};}
export function withoutFilter(filters:ProductFilters,key:FilterKey):ProductFilters{const next={...filters};delete next[key];return next;}
const money=(v:number)=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(v);
export function filterChips(f:ProductFilters,categories:readonly Category[]){
 const chips:{key:FilterKey;label:string}[]=[];
 const add=(key:FilterKey,label:string)=>chips.push({key,label});
 if(f.query)add('query',`Búsqueda: ${f.query}`);
 if(f.category)add('category',categories.find(c=>c.slug===f.category)?.name??f.category);
 if(f.type)add('type',f.type==='digital'?'Digitales':'Físicos');
 if(f.minPrice!==undefined)add('minPrice',`Desde ${money(f.minPrice)}`);
 if(f.maxPrice!==undefined)add('maxPrice',`Hasta ${money(f.maxPrice)}`);
 if(f.faculty)add('faculty',f.faculty);
 if(f.program)add('program',f.program);
 if(f.subject)add('subject',f.subject);
 if(f.semester!==undefined)add('semester',`Semestre ${f.semester}`);
 if(f.resourceType)add('resourceType',ACADEMIC_RESOURCE_LABELS[f.resourceType]);
 if(f.condition)add('condition',PRODUCT_CONDITION_LABELS[f.condition]);
 if(f.sortBy&&f.sortBy!=='recent')add('sortBy',f.sortBy==='price-asc'?'Menor precio':'Mayor precio');
 return chips;
}
