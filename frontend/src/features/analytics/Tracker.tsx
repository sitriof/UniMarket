'use client';
import {useEffect,useRef,useState} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {BarChart3,ShieldCheck} from 'lucide-react';
import {campaignChannel,channels,pageKind,preferenceCookie,referralChannel,type Channel} from './constants';
const storageKey='um_analytics_channel';
function preference(){const raw=document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(preferenceCookie+'='))?.split('=')[1];return raw==='1'?'yes':raw==='0'?'no':null;}
export function AnalyticsPreferences(){return <button type="button" className="cursor-pointer text-sm text-gray-300 underline-offset-4 hover:text-primary hover:underline" onClick={()=>window.dispatchEvent(new Event('um:analytics-preferences'))}>Preferencias de analítica</button>;}
export function AnalyticsTracker(){
 const pathname=usePathname();const params=useSearchParams();const source=params.get('utm_source')??'',medium=params.get('utm_medium')??'';
 const [consent,setConsent]=useState<'yes'|'no'|null>(null),[open,setOpen]=useState(false);
 const last=useRef('');
 useEffect(()=>{const p=preference();setConsent(p);setOpen(p===null);const handler=()=>setOpen(true);window.addEventListener('um:analytics-preferences',handler);return()=>window.removeEventListener('um:analytics-preferences',handler);},[]);
 function choose(accept:boolean){
  document.cookie=`${preferenceCookie}=${accept?'1':'0'}; Path=/; Max-Age=15552000; SameSite=Strict${location.protocol==='https:'?'; Secure':''}`;
  if(!accept){try{sessionStorage.removeItem(storageKey);}catch{}last.current='';}
  setConsent(accept?'yes':'no');setOpen(false);
 }
 useEffect(()=>{
  if(consent!=='yes')return;
  const kind=pageKind(pathname);if(!kind){last.current='';return;}
  const explicit=campaignChannel(source,medium);let previous:Channel|null=null;
  try{const saved=sessionStorage.getItem(storageKey);previous=channels.find(x=>x===saved)??null;}catch{}
  const channel=explicit??previous??referralChannel(document.referrer,location.origin);
  try{sessionStorage.setItem(storageKey,channel);}catch{}
  const key=pathname+'|'+channel;if(last.current===key)return;last.current=key;
  void fetch('/api/v1/analytics/view',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({page:kind,channel}),keepalive:true}).catch(()=>{});
 },[consent,pathname,source,medium]);
 if(!open)return null;
 return <aside aria-label="Preferencias de analítica" className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl rounded-2xl border border-border bg-surface p-4 shadow-xl sm:p-5"><div className="flex items-start gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent"><BarChart3 className="size-6"/></span><div className="min-w-0 space-y-2"><h2 className="font-bold">Ayúdanos a mejorar UniMarket</h2><p className="text-sm text-muted">Con tu permiso, contamos vistas de páginas públicas y canales de llegada de forma agregada. No enviamos datos a servicios externos ni registramos tu identidad en estos contadores.</p><p className="text-xs text-muted"><ShieldCheck className="mr-1 inline size-4"/> Puedes cambiar tu elección en el pie de página. <Link href="/informacion/privacidad" className="font-semibold underline">Política de privacidad</Link></p></div></div><div className="mt-4 flex flex-wrap gap-2 sm:justify-end"><button type="button" onClick={()=>choose(false)} className="min-h-11 flex-1 cursor-pointer rounded-lg border border-border bg-background px-4 text-sm font-semibold hover:bg-accent sm:flex-none">Solo necesarias</button><button type="button" onClick={()=>choose(true)} className="min-h-11 flex-1 cursor-pointer rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:flex-none">Permitir analítica</button></div></aside>;
}
