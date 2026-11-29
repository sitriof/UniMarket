import type { Metadata } from 'next';

import { Suspense } from 'react';


import { redirect, notFound } from 'next/navigation';

import { Package, FileText } from 'lucide-react';
import { PublicationHeader } from '@/features/marketplace/components/PublicationHeader';

import { Container } from '@/components/ui/Container';

import { getCurrentUser } from '@/features/auth/services/session.service';

import { getProductMedia } from '@/features/marketplace/services/product-media.service';

import { ProductError } from '@/features/marketplace/services/product.service';

import { ProductMediaManager } from '@/features/marketplace/components/ProductMediaManager';

export const metadata: Metadata = {
  title: 'Administrar archivos',

  robots: {
    index: false,
    follow: false,
  },
};

interface MediaPageProps {
  params: Promise<{
    id: string;
  }>;
}

const statusLabels = {
  DRAFT: 'Borrador',
  AVAILABLE: 'Disponible',
  RESERVED: 'Reservado',
  SOLD: 'Vendido',
  UNAVAILABLE: 'No disponible',
} as const;

const statusClasses = {
  DRAFT: 'bg-warning-background text-warning-foreground',

  AVAILABLE: 'bg-success-background text-success-foreground',

  RESERVED: 'bg-info-background text-info-foreground',

  SOLD: 'bg-error-background text-error-foreground',

  UNAVAILABLE: 'bg-background text-muted',
} as const;

async function loadProduct(userId: string, productId: string) {
  try {
    return await getProductMedia(userId, productId);
  } catch (error) {
    if (error instanceof ProductError && error.status === 404) {
      notFound();
    }

    throw error;
  }
}

async function MediaContent({ params }: MediaPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/iniciar-sesion');
  }

  const { id } = await params;

  const product = await loadProduct(user.id, id);

  const Icon = product.type === 'DIGITAL' ? FileText : Package;

  const serializedProduct = {
    ...product,

    files: product.files.map((file) => ({
      ...file,
      createdAt: file.createdAt.toISOString(),
    })),
  };

  return (
    <Container>
      <PublicationHeader mode="files"/>
      <div className="mx-auto mb-6 max-w-5xl space-y-5">
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-accent">
            <Icon className="size-7 text-accent-foreground" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="break-words font-semibold">{product.title}</h2>

            <p className="mt-1 text-sm text-muted">
              {product.type === 'PHYSICAL' ? 'Producto físico' : 'Recurso digital'}
            </p>

            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusClasses[product.status]}`}
            >
              {statusLabels[product.status]}
            </span>
          </div>
        </div>
      </div>

      <ProductMediaManager product={serializedProduct} />
    </Container>
  );
}

export default function MediaPage(props: MediaPageProps) {
  return (
    <section className="min-h-[60vh] bg-background py-10">
      <Suspense
        fallback={
          <Container>
            <p role="status" className="py-10 text-center text-muted">
              Cargando archivos...
            </p>
          </Container>
        }
      >
        <MediaContent {...props} />
      </Suspense>
    </section>
  );
}
