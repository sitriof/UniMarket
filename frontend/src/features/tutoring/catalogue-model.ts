import { knowledgeAreas } from './areas';
export const pageSize = 12;
export const modalities = ['VIRTUAL','PRESENCIAL','MIXTA'] as const;
export const sorts = ['recent','price-asc','price-desc','title'] as const;
export type Filters = { q:string; area:string; modality:string; min:string; max:string; available:boolean; sort:typeof sorts[number]; servicio:string; page:number };
export type SearchParams = Record<string,string|string[]|undefined>;
export const defaults:Filters = {q:'',area:'',modality:'',min:'',max:'',available:false,sort:'recent',servicio:'',page:1};
export const modalityLabels:Record<string,string> = {VIRTUAL:'Virtual',PRESENCIAL:'Presencial',MIXTA:'Virtual y presencial'};
export function parseFilters(p:SearchParams):Filters {
 const str=(k:string)=>{const v=p[k];return typeof v==='string'?v.trim():'';};
 const price=(k:string)=>/^\d{1,7}$/.test(str(k))&&Number(str(k))<=1000000?String(Number(str(k))):'';
 const service=str('servicio');
 return {q:str('q').slice(0,120),area:knowledgeAreas.find(a=>a===str('area'))??'',modality:modalities.find(m=>m===str('modality'))??'',min:price('min'),max:price('max'),available:str('available')==='1',sort:sorts.find(s=>s===str('sort'))??'recent',servicio:/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(service)?service:'',page:Math.min(10000,Math.max(1,Math.trunc(Number(str('page'))||1)))};
}
export function invalidRange(f:Filters){return f.min!==''&&f.max!==''&&Number(f.min)>Number(f.max);}
export function catalogueUrl(f:Filters){
 const p=new URLSearchParams();
 for(const k of ['q','area','modality','min','max','servicio'] as const)if(f[k])p.set(k,f[k]);
 if(f.available)p.set('available','1');if(f.sort!=='recent')p.set('sort',f.sort);if(f.page>1)p.set('page',String(f.page));
 return '/tutorias'+(p.size?'?'+p.toString():'');
}
export function matchingModalities(modality:string){return modality==='MIXTA'?['MIXTA']:modality==='VIRTUAL'||modality==='PRESENCIAL'?[modality,'MIXTA']:undefined;}
export function pageCount(total:number){return Math.max(1,Math.min(10000,Math.ceil(total/pageSize)));}
