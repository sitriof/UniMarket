import { publicMetadata } from '@/config/seo';
import { ArrowRight, BookOpen, FileText, GraduationCap, Package, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { Container } from '@/components/ui/Container';
import { CatalogContent } from '@/features/marketplace/components/CatalogContent';
import { CatalogSkeleton } from '@/features/marketplace/components/CatalogSkeleton';
import type { CatalogSearchParams } from '@/features/marketplace/utils/catalog-params';
export const metadata = publicMetadata(
  '/productos',
  'Productos y recursos académicos',
  'Explora calculadoras, apuntes, guías y ejercicios resueltos en el marketplace universitario de Cartagena. Proyecto académico con pagos simulados.',
);
export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  return (
    <Container className="space-y-5 py-8 sm:py-10">
      <header className="relative isolate overflow-hidden rounded-3xl bg-secondary p-6 text-white sm:p-9 lg:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-28 size-96 rounded-full border-[38px] border-primary/20"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 right-24 size-72 rounded-full border border-white/15"
        />
        <div className="relative grid items-center gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-4">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-primary">
              <ShoppingBag className="size-4" /> Tu marketplace universitario
            </p>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Todo lo que necesitas.
              <br />
              <span className="text-primary">En tu comunidad.</span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-gray-300 sm:text-base">
              Descubre apuntes, talleres, guías de estudio, tecnología y materiales para tu
              semestre. Compra a otros estudiantes en UniMarket.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { Icon: Package, label: 'Productos físicos' },
                { Icon: FileText, label: 'Recursos digitales' },
                { Icon: GraduationCap, label: 'Comunidad universitaria' },
              ].map(({ Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium"
                >
                  <Icon className="size-4 text-primary" />
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-3 rounded-2xl border border-white/15 bg-white/5 p-5 sm:p-6">
            <BookOpen className="size-8 text-primary" />
            <p className="text-lg font-bold">¿Tienes algo para compartir?</p>
            <p className="text-sm text-gray-300">
              Dale una nueva oportunidad a tus materiales y comparte tus conocimientos.
            </p>
            <Link
              href="/publicar"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary-hover"
            >
              Publicar producto
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </header>
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogContent searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
