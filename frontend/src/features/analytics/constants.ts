export const channels=['direct','instagram','facebook','whatsapp','organic','paid','campus','other'] as const;
export const pages=['home','catalog','product','categories','tutoring','information','promotions'] as const;
export type Channel=typeof channels[number];
export type PageKind=typeof pages[number];
export const channelLabels:Record<Channel,string>={direct:'Directo / desconocido',instagram:'Instagram',facebook:'Facebook',whatsapp:'WhatsApp',organic:'Buscadores (orgánico)',paid:'Campaña de pago (UTM)',campus:'Campus / QR',other:'Otros canales'};
export const pageLabels:Record<PageKind,string>={home:'Inicio',catalog:'Catálogo',product:'Detalle de producto',categories:'Categorías',tutoring:'Tutorías',information:'Información',promotions:'Promociones'};
export function pageKind(path:string):PageKind|null{
 if(path==='/promociones')return 'promotions';if(path==='/')return 'home';if(path==='/productos')return 'catalog';if(path==='/categorias')return 'categories';if(path==='/tutorias')return 'tutoring';if(/^\/productos\/[^/]+$/.test(path))return 'product';if(/^\/informacion\/[^/]+$/.test(path))return 'information';return null;
}
export function campaignChannel(source:string,medium:string):Channel|null{
 const s=source.toLowerCase().trim(),m=medium.toLowerCase().trim();
 if(['cpc','ppc','paid','paid_social','paid_search'].includes(m))return 'paid';
 if(['instagram','ig'].includes(s))return 'instagram';if(['facebook','fb'].includes(s))return 'facebook';if(['whatsapp','wa'].includes(s))return 'whatsapp';if(['campus','qr','universidad'].includes(s)||m==='qr')return 'campus';if(m==='organic')return 'organic';return s||m?'other':null;
}
export function referralChannel(referrer:string,origin:string):Channel {
 try{const u=new URL(referrer);if(u.origin===origin)return 'direct';const host=u.hostname.toLowerCase();const matches=(domain:string)=>host===domain||host.endsWith('.'+domain);
 if(matches('instagram.com'))return 'instagram';if(matches('facebook.com')||matches('fb.com'))return 'facebook';if(matches('whatsapp.com')||matches('wa.me'))return 'whatsapp';if(matches('google.com')||matches('google.com.co')||matches('bing.com')||matches('duckduckgo.com'))return 'organic';return 'other';}catch{return 'direct';}
}
export const preferenceCookie='um_analytics';
