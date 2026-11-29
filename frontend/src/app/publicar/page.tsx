import type { Metadata } from 'next';

import { Suspense } from 'react';
import { redirect } from 'next/navigation';

import { Container } from '@/components/ui/Container';
import { prisma } from '@/lib/prisma';

import { getCurrentUser } from '@/features/auth/services/session.service';
import { PublicationHeader } from '@/features/marketplace/components/PublicationHeader';
import { PublishProductForm } from '@/features/marketplace/components/PublishProductForm';

export const metadata: Metadata = {
  title: 'Publicar producto',
  description: 'Publica productos físicos y recursos académicos en UniMarket.',
  robots: {
    index: false,
    follow: false,
  },
};

async function PublishContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/iniciar-sesion');
  }

  const categories = await prisma.category.findMany({
    where: {
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      attributeKeys: true,
    },
    orderBy: {
      name: 'asc',
    },
  });

  return (
    <Container>
      <PublicationHeader mode="create"/>

      {categories.length > 0 ? (
        <PublishProductForm categories={categories} />
      ) : (
        <div className="mx-auto max-w-3xl rounded-lg border border-border bg-surface p-6 text-center">
          <p className="font-semibold">No hay categorías disponibles.</p>

          <p className="mt-2 text-sm text-muted">Inténtalo nuevamente más adelante.</p>
        </div>
      )}
    </Container>
  );
}

export default function PublishPage() {
  return (
    <section className="min-h-[60vh] bg-background py-10">
      <Suspense
        fallback={
          <Container>
            <p role="status" className="py-10 text-center text-muted">
              Cargando formulario...
            </p>
          </Container>
        }
      >
        <PublishContent />
      </Suspense>
    </section>
  );
}
