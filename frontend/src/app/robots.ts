import type { MetadataRoute } from 'next';
import { seoEnabled, siteOrigin } from '@/config/seo';
export default function robots():MetadataRoute.Robots {
  if(!seoEnabled || !siteOrigin)return {rules:{userAgent:'*',disallow:'/'}};
  return {rules:{userAgent:'*',allow:['/','/api/v1/images/'],disallow:['/admin','/mi-cuenta','/carrito','/checkout','/favoritos','/perfil','/iniciar-sesion','/registro','/publicar','/api/']},sitemap:`${siteOrigin}/sitemap.xml`};
}
