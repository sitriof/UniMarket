export type PublicationStatus = 'DRAFT' | 'AVAILABLE' | 'RESERVED' | 'SOLD' | 'UNAVAILABLE';
export type Publication = {
  id: string; title: string; slug: string; price: number; type: 'PHYSICAL' | 'DIGITAL';
  status: PublicationStatus; stock: number | null; createdAt: string; updatedAt: string;
  category: string; categoryActive: boolean; moderated: boolean; imageId: string | null;
  imageCount: number; fileCount: number; fileFormat: string | null; pendingReservation: boolean; openActivity?: boolean;
};
export type PublicationFilter = 'ALL' | PublicationStatus | 'HIDDEN' | 'VISIBLE';
export type PublicationSort = 'RECENT' | 'UPDATED' | 'PRICE_ASC' | 'PRICE_DESC' | 'NAME';
export const publicationLabels: Record<PublicationStatus,string> = { DRAFT:'Borrador', AVAILABLE:'Disponible', RESERVED:'Reservado', SOLD:'Vendido', UNAVAILABLE:'Pausado' };
export const publicationStyles: Record<PublicationStatus,string> = { DRAFT:'bg-warning-background text-warning-foreground', AVAILABLE:'bg-success-background text-success-foreground', RESERVED:'bg-info-background text-info-foreground', SOLD:'bg-background text-foreground', UNAVAILABLE:'bg-background text-muted' };
export function isVisible(p: Publication) {
  return p.status==='AVAILABLE' && !p.moderated && p.categoryActive && (p.type==='PHYSICAL' ? (p.stock??0)>0 : p.fileCount>0);
}
export function visibilityReason(p: Publication): string {
  if(p.moderated) return 'Ocultada por moderación';
  if(p.status==='DRAFT') return 'Borrador sin publicar';
  if(p.status==='SOLD') return 'Producto vendido';
  if(p.status==='RESERVED') return 'Inventario reservado';
  if(p.status==='UNAVAILABLE') return 'Publicación pausada';
  if(!p.categoryActive) return 'Categoría no disponible';
  if(p.type==='PHYSICAL' && !(p.stock && p.stock>0)) return 'Sin inventario disponible';
  if(p.type==='DIGITAL' && !p.fileCount) return 'Falta cargar el archivo digital';
  return 'Visible en el catálogo';
}
export function publicationCounts(rows: Publication[]) {
  return {total:rows.length,visible:rows.filter(isVisible).length,drafts:rows.filter(p=>p.status==='DRAFT').length,
    sold:rows.filter(p=>p.status==='SOLD').length, reserved:rows.filter(p=>p.status==='RESERVED').length,
    paused:rows.filter(p=>p.status==='UNAVAILABLE').length, moderated:rows.filter(p=>p.moderated).length,
    noImages:rows.filter(p=>!p.imageCount).length,
    stock:rows.filter(p=>p.type==='PHYSICAL').reduce((sum,p)=>sum+(p.stock??0),0)};
}
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es-CO').trim();
export function filterPublications(rows:Publication[], query:string, filter:PublicationFilter, kind:'ALL'|'PHYSICAL'|'DIGITAL', category:string, sort:PublicationSort) {
  const q=normalize(query);
  return rows.filter(p=>(filter==='ALL'||(filter==='HIDDEN'?p.moderated:filter==='VISIBLE'?isVisible(p):p.status===filter)) &&
    (kind==='ALL'||kind===p.type) && (!category||category===p.category) && (!q||normalize(`${p.title} ${p.category} ${p.fileFormat??''}`).includes(q)))
    .sort((a,b)=> (sort==='PRICE_ASC'?a.price-b.price:sort==='PRICE_DESC'?b.price-a.price:sort==='NAME'?a.title.localeCompare(b.title,'es-CO'):sort==='UPDATED'?b.updatedAt.localeCompare(a.updatedAt):b.createdAt.localeCompare(a.createdAt)) || a.id.localeCompare(b.id));
}
export const PUBLICATION_PAGE_SIZE=12;
