import type { MetadataRoute } from 'next';
import { cacheLife } from 'next/cache';
import { seoEnabled, siteOrigin, publicPaths } from '@/config/seo';
import { prisma } from '@/lib/prisma';
import { publicProductWhere } from '@/features/marketplace/services/catalog.service';
export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  'use cache';
  cacheLife('minutes');
  if(!seoEnabled||!siteOrigin)return [];
  const products=await prisma.product.findMany({where:publicProductWhere,select:{slug:true,updatedAt:true},orderBy:{updatedAt:'desc'},take:5000});
  return [...publicPaths.map(path=>({url:new URL(path,siteOrigin!).href})),...products.map(p=>({url:new URL(`/productos/${encodeURIComponent(p.slug)}`,siteOrigin!).href,lastModified:p.updatedAt}))];
}
