import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { ShoppingError } from '@/features/shopping/service';
export const PROVIDER = 'WOMPI_SANDBOX';
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
export function config() {
 const publicKey = process.env.WOMPI_PUBLIC_KEY ?? '';
 const privateKey = process.env.WOMPI_PRIVATE_KEY ?? '';
 const integrity = process.env.WOMPI_INTEGRITY_SECRET ?? '';
 const events = process.env.WOMPI_EVENTS_SECRET ?? '';
 const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
 if (process.env.WOMPI_ENVIRONMENT !== 'sandbox' || !publicKey.startsWith('pub_test_') || !privateKey.startsWith('prv_test_') || !integrity.startsWith('test_integrity_') || !events.startsWith('test_events_')) throw new ShoppingError('Configura las credenciales Sandbox de Wompi.',503);
 return {publicKey,privateKey,integrity,events,origin};
}
export function checkoutUrl(payment: {reference:string;amount:number}, _orderId:string) {
 const c=config(); const amount=String(payment.amount*100);
 const url=new URL('https://checkout.wompi.co/p/');
 // Sandbox local: omitimos redirect-url hasta disponer de una URL HTTPS pública.
 const params = new URLSearchParams({'public-key':c.publicKey,'currency':'COP','amount-in-cents':amount,'reference':payment.reference});
 url.search = params.toString() + '&signature:integrity=' + sha(payment.reference+amount+'COP'+c.integrity);
 return url.toString();
}
export interface WompiTransaction {id:string;reference:string;amount_in_cents:number;currency:string;status:string;payment_method_type?:string}
export async function fetchTransaction(id:string):Promise<WompiTransaction> {
 if(!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) throw new ShoppingError('Identificador de transacción inválido.',400);
 const c=config();
 const r=await fetch('https://sandbox.wompi.co/v1/transactions/'+encodeURIComponent(id),{headers:{Authorization:'Bearer '+c.privateKey},cache:'no-store',signal:AbortSignal.timeout(12000)});
 if(!r.ok) throw new ShoppingError('No se pudo consultar la transacción en Wompi Sandbox.',502);
 const t=(await r.json()).data;
 if(!t || t.id!==id || typeof t.reference!=='string' || !Number.isSafeInteger(t.amount_in_cents) || typeof t.currency!=='string' || typeof t.status!=='string') throw new ShoppingError('Respuesta de Wompi no válida.',502);
 return t;
}
export function validEvent(body:unknown, header:string|null):boolean {
 if(!body || typeof body!=='object') return false;
 const e=body as {event?:unknown;environment?:unknown;timestamp?:unknown;data?:unknown;signature?:{properties?:unknown;checksum?:unknown}};
 if(e.event!=='transaction.updated' || e.environment!=='test' || !Number.isSafeInteger(e.timestamp) || !Array.isArray(e.signature?.properties) || e.signature.properties.length<1 || e.signature.properties.length>20) return false;
 const parts:string[]=[];
 for(const path of e.signature.properties){
  if(typeof path!=='string'||!/^transaction\.[a-zA-Z0-9_.]+$/.test(path))return false;
  let value:unknown=e.data;
  for(const key of path.split('.')){if(!value||typeof value!=='object'||!Object.prototype.hasOwnProperty.call(value,key))return false;value=(value as Record<string,unknown>)[key];}
  if(typeof value!=='string'&&typeof value!=='number'&&typeof value!=='boolean')return false;
  parts.push(String(value));
 }
 const received=header??e.signature.checksum;
 if(typeof received!=='string'||! /^[a-fA-F0-9]{64}$/.test(received))return false;
 return timingSafeEqual(Buffer.from(received,'hex'),Buffer.from(sha(parts.join('')+String(e.timestamp)+config().events),'hex'));
}
