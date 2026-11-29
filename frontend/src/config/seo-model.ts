import { siteConfig } from './site';

export const brandAssets = {
  logo: '/brand/unimarket-logo.png',
  social: '/brand/unimarket-social.png',
  socialWidth: 1200,
  socialHeight: 630,
  socialAlt: 'UniMarket: marketplace universitario, proyecto académico',
} as const;

export function configuredOrigin(value: string | undefined): string | null {
  try {
    const url = new URL(value ?? '');
    if (
      url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' ||
      url.search || url.hash || ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    ) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function brandedTitle(path: string, value: string): string {
  const title = value.trim() || 'Marketplace universitario';
  const name = siteConfig.name;
  const lower = title.toLowerCase();
  const brand = name.toLowerCase();
  if (lower === brand || lower.startsWith(`${brand} | `) || lower.endsWith(` | ${brand}`)) {
    return title;
  }
  return path === '/' ? `${name} | ${title}` : `${title} | ${name}`;
}

export function seoDescription(value: string, product = false): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  const suffix = product ? ' Proyecto académico; pagos simulados.' : '';
  const limit = 160 - suffix.length;
  const summary = Array.from(clean).slice(0, limit).join('').trimEnd();
  return `${summary}${suffix}`.trim();
}

// Only public same-origin product-image endpoints. Never publish a private or external URL.
export function productImageUrl(origin: string, image?: string): string | undefined {
  if (!image || !/^\/api\/v1\/images\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(image)) {
    return undefined;
  }
  return new URL(image, origin).href;
}

export function websiteGraph(origin: string) {
  const url = new URL('/', origin).href;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${url}#website`,
        url,
        name: siteConfig.name,
        alternateName: 'UniMarket UDC',
        description: siteConfig.description,
        inLanguage: siteConfig.language,
        publisher: { '@id': `${url}#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${url}#organization`,
        name: siteConfig.name,
        url,
        description: 'Proyecto académico independiente de comercio electrónico universitario en Cartagena, con pagos simulados.',
        logo: {
          '@type': 'ImageObject',
          url: new URL(brandAssets.logo, origin).href,
          width: 512,
          height: 512,
        },
      },
    ],
  };
}

export function productBreadcrumb(origin: string, slug: string, title: string) {
  const items = [
    { name: 'Inicio', path: '/' },
    { name: 'Productos', path: '/productos' },
    { name: title, path: `/productos/${encodeURIComponent(slug)}` },
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: new URL(path, origin).href,
    })),
  };
}

// Prevent user-controlled titles from closing the script element.
export function serializeStructuredData(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
