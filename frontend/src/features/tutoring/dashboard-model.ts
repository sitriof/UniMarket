export type Service = {
  id:string;title:string;description:string;hourlyPrice:number;modality:string;isActive:boolean;moderated:boolean;openActivity?:boolean;
  subject:{name:string}|null;knowledgeArea:string|null;academicProgram:string|null;subjectName:string|null;topics:string[];
  slots:{id:string;startsAt:string;endsAt:string;bookings:{id:string}[]}[];
};
export type Reservation = {
  id:string;orderId:string|null;slotId:string|null;serviceId:string;startsAt:string;endsAt:string;
  status:'PENDING_PAYMENT'|'CONFIRMED'|'COMPLETED'|'CANCELLED';title:string;modality:string;amount:number;
  sellerNetAmount:number|null;commissionAmount:number|null;sellerProcessingFee:number|null;
  student:{id:string;name:string;avatarKey:string|null;publicProgram:string|null;active:boolean};
  orderStatus:string|null;
};
export const modalityLabel=(mode:string)=>(({VIRTUAL:'Virtual',PRESENCIAL:'Presencial',MIXTA:'Virtual o presencial'} as Record<string,string>)[mode]??'No especificada');
const dayFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'});
export function dayKey(value:string|Date){const p=dayFormatter.formatToParts(typeof value==="string"?new Date(value):value);const part=(type:string)=>p.find(x=>x.type===type)?.value;return `${part('year')}-${part('month')}-${part('day')}`;}
export function localTime(value:string){return new Intl.DateTimeFormat('es-CO',{timeZone:'America/Bogota',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date(value));}
export function localDate(value:string){return new Intl.DateTimeFormat('es-CO',{timeZone:'America/Bogota',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(value));}
export function monthShift(month:string,offset:number){const [y,m]=month.split('-').map(Number);return new Date(Date.UTC(y,m-1+offset,1)).toISOString().slice(0,7);}
export function monthCells(month:string){const [y,m]=month.split('-').map(Number);const first=new Date(Date.UTC(y,m-1,1));const pad=(first.getUTCDay()+6)%7;return [...Array<string|null>(pad).fill(null),...Array.from({length:new Date(Date.UTC(y,m,0)).getUTCDate()},(_,i)=>`${month}-${String(i+1).padStart(2,'0')}`)];}
export type EventKind='free'|'held'|'inactive'|'confirmed'|'completed';
export type AgendaEvent={id:string;title:string;serviceId:string;startsAt:string;endsAt:string;kind:EventKind;bookingId?:string};
export const eventLabels:Record<EventKind,string>={free:'Horario publicado',held:'Horario reservado',inactive:'No publicado',confirmed:'Sesión confirmada',completed:'Sesión completada'};
export function agendaEvents(services:Service[],bookings:Reservation[]){
  const matched=new Set(bookings.flatMap(b=>b.slotId?[b.slotId]:[]));
  const events:AgendaEvent[]=bookings.filter(b=>b.status==='CONFIRMED'||b.status==='COMPLETED').map(b=>({id:b.id,title:b.title,serviceId:b.serviceId,startsAt:b.startsAt,endsAt:b.endsAt,kind:b.status==='COMPLETED'?'completed':'confirmed',bookingId:b.id}));
  for(const s of services)for(const slot of s.slots){if(matched.has(slot.id))continue;events.push({id:slot.id,title:s.title,serviceId:s.id,startsAt:slot.startsAt,endsAt:slot.endsAt,kind:slot.bookings.length?'held':s.isActive&&!s.moderated?'free':'inactive'});}
  return events.sort((a,b)=>a.startsAt.localeCompare(b.startsAt));
}
export function bookingPhase(b:Reservation,now:string){if(b.status==='COMPLETED')return 'completed';if(b.status!=='CONFIRMED')return 'other';return b.endsAt<=now?'verify':'upcoming';}
export function metrics(services:Service[],bookings:Reservation[],now:string){return {active:services.filter(s=>s.isActive&&!s.moderated).length,free:agendaEvents(services,bookings).filter(e=>e.kind==='free'&&e.startsAt>now).length,upcoming:bookings.filter(b=>bookingPhase(b,now)==='upcoming').length,verify:bookings.filter(b=>bookingPhase(b,now)==='verify').length,completed:bookings.filter(b=>b.status==='COMPLETED').length,net:bookings.reduce((s,b)=>s+(b.sellerNetAmount??0),0)};}
