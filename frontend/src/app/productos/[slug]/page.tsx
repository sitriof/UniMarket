import { publicMetadata } from '@/config/seo';
import { CommerceView } from '@/features/analytics/CommerceView';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { Container } from '@/components/ui/Container';

import { ProductDetails } from '@/features/marketplace/components/ProductDetails';

import { getProductBySlug } from '@/features/marketplace/services/marketplace.service';

interface ProductPageProps {
  readonly params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Producto no encontrado',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return publicMetadata(`/productos/${encodeURIComponent(product.slug)}`, product.title, product.description, product.images[0]?.src);
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return <>
    <CommerceView kind="product" items={[{item_id:product.id,price:product.price,item_category:product.type,quantity:1}]} />
    <ProductDetails product={product} />
  </>;
}

function ProductDetailsLoading() {
  return (
    <div role="status" className="grid gap-6 lg:grid-cols-2">
      <span className="sr-only">Cargando información del producto.</span>

      <div
        aria-hidden="true"
        className="aspect-square rounded-2xl bg-border motion-safe:animate-pulse"
      />

      <div
        aria-hidden="true"
        className="space-y-6 rounded-2xl border border-border bg-surface p-8 motion-safe:animate-pulse"
      >
        <div className="h-4 w-28 rounded bg-border" />
        <div className="h-8 w-full rounded bg-border" />
        <div className="h-8 w-2/3 rounded bg-border" />
        <div className="h-10 w-36 rounded bg-border" />
        <div className="h-24 rounded bg-border" />
        <div className="h-12 rounded bg-border" />
        <div className="h-12 rounded bg-border" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Container className="py-8 sm:py-12">
      <Suspense fallback={<ProductDetailsLoading />}>
        <ProductPageContent params={params} />
      </Suspense>
    </Container>
  );
}
