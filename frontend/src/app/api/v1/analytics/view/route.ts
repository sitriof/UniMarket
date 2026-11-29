import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { isSameOrigin } from '@/features/auth/services/request.service';
import { channels,pages,preferenceCookie } from '@/features/analytics/constants';
const input=z.object({channel:z.enum(channels),page:z.enum(pages)}).strict();
let windowStart=0,count=0;
export async function POST(request:Request){
 if(!isSameOrigin(request))return new Response(null,{status:403});
 if(!request.headers.get('cookie')?.split(';').some(v=>v.trim()===`${preferenceCookie}=1`))return new Response(null,{status:204});
 if(!request.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:415});
 const now=Date.now();if(now-windowStart>=60000){windowStart=now;count=0;}if(++count>600)return new Response(null,{status:429});
 const reader=request.body?.getReader();if(!reader)return new Response(null,{status:400});
 try{
  let size=0;const decoder=new TextDecoder();let text='';
  while(true){const chunk=await reader.read();if(chunk.done)break;size+=chunk.value.byteLength;if(size>512){await reader.cancel();return new Response(null,{status:413});}text+=decoder.decode(chunk.value,{stream:true});}text+=decoder.decode();
  const parsed=input.safeParse(JSON.parse(text));if(!parsed.success)return new Response(null,{status:400});
  const day=new Date(now-5*3600000).toISOString().slice(0,10);const key={day,...parsed.data};
  try{await prisma.analyticsDaily.upsert({where:{day_channel_page:key},create:{...key,views:1},update:{views:{increment:1}}});}catch(e){if(typeof e==='object'&&e!==null&&'code'in e&&e.code==='P2002')await prisma.analyticsDaily.update({where:{day_channel_page:key},data:{views:{increment:1}}});else throw e;}
  return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
 }catch(e){if(e instanceof SyntaxError)return new Response(null,{status:400});console.error('Analytics counter failed',e);return new Response(null,{status:503});}finally{reader.releaseLock();}
}
