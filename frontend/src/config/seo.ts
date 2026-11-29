import 'server-only';
import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { brandAssets, brandedTitle, configuredOrigin, productImageUrl, seoDescription } from './seo-model';

export const siteOrigin = configuredOrigin(process.env.SITE_URL);
export const seoEnabled = process.env.SEO_INDEXING === '1' && !!siteOrigin;
export const publicPaths = ['/', '/productos', '/categorias', '/tutorias', '/promociones'] as const;

export function publicMetadata(
  path: string,
  title: string,
  description: string,
  image?: string,
): Metadata {
  const canonical = siteOrigin ? new URL(path, siteOrigin).href : undefined;
  const fullTitle = brandedTitle(path, title);
  const isProduct = path.startsWith('/productos/');
  const summary = seoDescription(description, isProduct);
  const productImage = siteOrigin && isProduct ? productImageUrl(siteOrigin, image) : undefined;
  const socialImage = siteOrigin ? new URL(brandAssets.social, siteOrigin).href : undefined;
  const ogImage = productImage
    ? { url: productImage, alt: title }
    : socialImage
      ? { url: socialImage, width: brandAssets.socialWidth, height: brandAssets.socialHeight, alt: brandAssets.socialAlt }
      : undefined;

  return {
    title: { absolute: fullTitle },
    description: summary,
    robots: { index: seoEnabled, follow: seoEnabled },
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      type: 'website',
      locale: siteConfig.locale,
      siteName: siteConfig.name,
      title: fullTitle,
      description: summary,
      ...(canonical ? { url: canonical } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    twitter: {
      card: productImage ? 'summary' : 'summary_large_image',
      title: fullTitle,
      description: summary,
      ...(ogImage ? { images: [{ url: ogImage.url, alt: ogImage.alt }] } : {}),
    },
  };
}
