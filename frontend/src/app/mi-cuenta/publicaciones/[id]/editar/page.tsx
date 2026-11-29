import type { Metadata } from 'next';

import { Suspense } from 'react';
import Link from 'next/link';

import { redirect, notFound } from 'next/navigation';

import { PublicationHeader } from '@/features/marketplace/components/PublicationHeader';

import { Container } from '@/components/ui/Container';
import { prisma } from '@/lib/prisma';

import { getCurrentUser } from '@/features/auth/services/session.service';

import { PublishProductForm } from '@/features/marketplace/components/PublishProductForm';

import { createProductSchema } from '@/features/marketplace/schemas/product.schema';

export const metadata: Metadata = {
  title: 'Editar publicación',
  robots: {
    index: false,
    follow: false,
  },
};

interface EditPageProps {
  params: Promise<{
    id: string;
  }>;
}

function normalizeEnum(value: string) {
  return value.toLowerCase().replace(/_/g, '-');
}

async function EditProductContent({ params }: EditPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/iniciar-sesion');
  }

  const { id } = await params;

  const product = await prisma.product.findFirst({
    where: {
      id,
      sellerId: user.id,
      deletedAt: null,
    },
  });

  if (!product) {
    notFound();
  }

  if (product.status === 'RESERVED' || product.status === 'SOLD') {
    return (
      <Container>
        <div className="mx-auto max-w-3xl rounded-xl border border-border bg-surface p-6">
          <h1 className="text-xl font-bold">Publicación no editable</h1>

          <p className="mt-3 text-muted">No puedes editar un producto reservado o vendido.</p>

          <Link
            href="/mi-cuenta/publicaciones"
            className="mt-5 inline-flex font-semibold underline"
          >
            Volver a mis publicaciones
          </Link>
        </div>
      </Container>
    );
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

  const commonData = {
    title: product.title,
    description: product.description,
    price: product.price,
    categoryId: product.categoryId,
    academicFacultyName: product.academicFacultyName ?? undefined,
    academicProgramName: product.academicProgramName ?? undefined,
    academicSubjectName: product.academicSubjectName ?? undefined,
    academicProgramId: product.academicProgramId ?? undefined,
    subjectId: product.subjectId ?? undefined,
    topics: product.topics,
    attributes: product.attributes ?? {},
    recommendedSemester: product.recommendedSemester ?? undefined,
  };

  const rawData =
    product.type === 'PHYSICAL'
      ? {
          ...commonData,

          type: 'physical',

          condition: normalizeEnum(product.condition ?? 'GOOD'),

          stock: product.stock ?? 1,
          defects: product.defects ?? undefined,
        }
      : {
          ...commonData,

          type: 'digital',

          resourceType: normalizeEnum(product.resourceType ?? 'OTHER'),

          fileFormat: product.fileFormat ?? 'PDF',

          difficulty: product.difficulty ? normalizeEnum(product.difficulty) : undefined,

          language: product.language ?? 'Español',
          pageCount: product.pageCount ?? undefined,
          exerciseCount: product.exerciseCount ?? undefined,
        };

  const parsed = createProductSchema.safeParse(rawData);

  if (!parsed.success) {
    return (
      <Container>
        <div className="mx-auto max-w-3xl rounded-xl border border-border bg-surface p-6">
          <h1 className="text-xl font-bold">No se pudo cargar la publicación</h1>

          <p className="mt-3 text-muted">La publicación contiene datos que requieren revisión.</p>

          <Link
            href="/mi-cuenta/publicaciones"
            className="mt-5 inline-flex font-semibold underline"
          >
            Volver a mis publicaciones
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <PublicationHeader mode="edit"/>

      <PublishProductForm
        categories={categories}
        productId={product.id}
        initialData={parsed.data}
      />
    </Container>
  );
}

export default function EditProductPage(props: EditPageProps) {
  return (
    <section className="min-h-[60vh] bg-background py-10">
      <Suspense
        fallback={
          <Container>
            <p role="status" className="py-10 text-center text-muted">
              Cargando publicación...
            </p>
          </Container>
        }
      >
        <EditProductContent {...props} />
      </Suspense>
    </section>
  );
}
