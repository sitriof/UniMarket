import { ArrowLeft, PackageSearch } from 'lucide-react';
import Link from 'next/link';

import { Container } from '@/components/ui/Container';

export default function ProductNotFound() {
  return (
    <Container className="py-16 sm:py-24">
      <section className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl border border-border bg-surface p-8 text-center sm:p-12">
        <div className="flex size-24 items-center justify-center rounded-full bg-accent">
          <PackageSearch className="size-12 text-secondary" strokeWidth={1.5} aria-hidden="true" />
        </div>

        <h1 className="mt-6 text-2xl font-bold sm:text-3xl">Producto no encontrado</h1>

        <p className="mt-4 max-w-md text-muted">
          La publicación que buscas no existe, fue eliminada o ya no se encuentra disponible en
          UniMarket.
        </p>

        <Link
          href="/productos"
          className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
          Volver al catálogo
        </Link>

        <Link href="/" className="mt-5 text-sm font-medium text-info-foreground hover:underline">
          Ir a la página principal
        </Link>
      </section>
    </Container>
  );
}
