import 'server-only';
import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';

function configuredOrigin(){
  try {
    const u=new URL(process.env.SITE_URL ?? '');
    if(u.protocol!=='https:' || u.username || u.password || u.pathname!=='/' || u.search || u.hash || ['localhost','127.0.0.1','[::1]'].includes(u.hostname)) return null;
    return u.origin;
  } catch {return null;}
}
export const siteOrigin=configuredOrigin();
export const seoEnabled=process.env.SEO_INDEXING==='1' && !!siteOrigin;
export const publicPaths=['/','/productos','/categorias','/tutorias','/promociones'] as const;
export function publicMetadata(path:string,title:string,description:string,image?:string):Metadata {
  const canonical=siteOrigin?new URL(path,siteOrigin).href:undefined;
  const summary=description.replace(/\s+/g,' ').trim().slice(0,160);
  return {title,description:summary,robots:{index:seoEnabled,follow:seoEnabled},
    ...(canonical?{alternates:{canonical}}:{}),
    openGraph:{type:'website',locale:'es_CO',siteName:siteConfig.name,title,description:summary,...(canonical?{url:canonical}:{}),...(image&&siteOrigin&&image.startsWith('/')&&!image.startsWith('//')?{images:[new URL(image,siteOrigin).href]}:{})},
    twitter:{card:'summary',title,description:summary}};
}
