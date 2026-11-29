import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight, GraduationCap, LayoutGrid, Search, ShoppingBag } from 'lucide-react';
import { publicMetadata } from '@/config/seo';
import { Container } from '@/components/ui/Container';
import { categoryDirectory } from '@/features/marketplace/services/category-directory';
import { CategoryDirectory } from '@/features/marketplace/components/CategoryDirectory';

export const metadata = publicMetadata(
  '/categorias',
  'Categorías de productos universitarios',
  'Explora categorías de apuntes, guías, libros, tecnología y materiales universitarios en UniMarket, proyecto académico en Cartagena.',
);

async function Content() {
  return <CategoryDirectory categories={await categoryDirectory()} />;
}

function Loading() {
  return (
    <div role="status" className="space-y-5">
      <span className="sr-only">Cargando categorías…</span>
      <div aria-hidden="true" className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-border motion-safe:animate-pulse" />
        ))}
      </div>
      <div aria-hidden="true" className="h-28 rounded-2xl bg-border motion-safe:animate-pulse" />
      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-64 rounded-2xl bg-border motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Container className="space-y-6 py-8 sm:py-10">
      <header className="relative isolate overflow-hidden rounded-3xl bg-secondary p-6 text-white sm:p-9 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-28 size-96 rounded-full border-[38px] border-primary/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-24 size-72 rounded-full border border-white/15"
        />
        <div className="relative grid items-center gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-4">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-primary">
              <LayoutGrid className="size-4" aria-hidden="true" /> Explora UniMarket
            </p>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Encuentra lo que buscas.
              <br />
              <span className="text-primary">A tu manera.</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base">
              Descubre nuestras categorías de productos físicos y recursos académicos. Todo para tu
              vida universitaria, en un solo lugar.
            </p>
            <Link
              href="/productos"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:bg-primary-hover"
            >
              <ShoppingBag aria-hidden="true" className="size-5" /> Ver todos los productos{' '}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="space-y-4 rounded-2xl border border-white/15 bg-white/5 p-5 sm:p-6">
            <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Search aria-hidden="true" className="size-6" />
            </div>
            <p className="text-lg font-bold">De la búsqueda a tu semestre</p>
            <p className="text-sm text-gray-300">
              Elige una categoría para acceder al catálogo con el filtro aplicado.
            </p>
            <div className="flex items-center gap-2 border-t border-white/15 pt-4 text-xs font-semibold text-gray-300">
              <GraduationCap aria-hidden="true" className="size-5 text-primary" /> Hecho para la
              comunidad universitaria
            </div>
          </div>
        </div>
      </header>
      <Suspense fallback={<Loading />}>
        <Content />
      </Suspense>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-accent p-5 sm:p-7">
        <div className="min-w-0">
          <h2 className="text-lg font-bold">¿Necesitas ayuda con una materia?</h2>
          <p className="mt-1 text-sm text-muted">
            Encuentra estudiantes que ofrecen sesiones académicas virtuales y presenciales.
          </p>
        </div>
        <Link
          href="/tutorias"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-secondary px-5 text-sm font-semibold text-white hover:bg-secondary-hover"
        >
          <GraduationCap className="size-5 text-primary" aria-hidden="true" /> Explorar tutorías{' '}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </Container>
  );
}
