import 'server-only';
import { seoEnabled, siteOrigin } from '@/config/seo';
import { productBreadcrumb, serializeStructuredData, websiteGraph } from '@/config/seo-model';

function JsonLd({ data }: { readonly data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeStructuredData(data) }}
    />
  );
}

export function WebsiteStructuredData() {
  if (!seoEnabled || !siteOrigin) return null;
  return <JsonLd data={websiteGraph(siteOrigin)} />;
}

export function ProductBreadcrumbStructuredData({ slug, title }: { readonly slug: string; readonly title: string }) {
  if (!seoEnabled || !siteOrigin) return null;
  return <JsonLd data={productBreadcrumb(siteOrigin, slug, title)} />;
}
