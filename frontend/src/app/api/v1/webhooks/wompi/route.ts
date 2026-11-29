import { validEvent } from '@/features/payments/wompi';
import { reconcile } from '@/features/payments/service';
export async function POST(r:Request){
 try{
  const raw=await r.text(); if(raw.length>65536)return new Response(null,{status:413});
  const body=JSON.parse(raw);
  if(!validEvent(body,r.headers.get('x-event-checksum')))return new Response(null,{status:400});
  const id=body.data?.transaction?.id;
  if(typeof id!=='string')return new Response(null,{status:400});
  await reconcile(id); return new Response(null,{status:200});
 }catch(e){console.error('Wompi webhook:',e instanceof Error?e.message:'Error');return new Response(null,{status:500});}
}
