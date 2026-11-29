export const referralPattern=/^UNI-[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/i;
export function referralCode(id:string){return `UNI-${id.toUpperCase()}`;}
export const destinations={PRODUCTS:{label:'Explorar productos',href:'/productos'},TUTORING:{label:'Explorar tutorías',href:'/tutorias'}} as const;
export type Destination=keyof typeof destinations;
export const recognitionMinimum=5;
export const recognitionScore=4.5;
export function qualifies(average:number|null,count:number){return count>=recognitionMinimum && (average??0)>=recognitionScore;}
