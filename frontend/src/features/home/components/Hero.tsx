import { ArrowRight, BookOpen, GraduationCap, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

import { Container } from '@/components/ui/Container';

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="py-8 sm:py-12">
      <Container>
        <div className="relative grid overflow-hidden rounded-2xl bg-secondary text-white lg:grid-cols-2">
          {/* Main content */}
          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <p className="mb-5 text-xs font-semibold uppercase tracking-widest text-primary sm:text-sm">
              Tu comunidad, tu marketplace
            </p>

            <h1
              id="hero-title"
              className="max-w-2xl text-3xl leading-tight font-bold tracking-tight sm:text-4xl xl:text-5xl"
            >
              Todo lo que necesitas para tu{' '}
              <span className="text-primary">vida universitaria.</span>
            </h1>

            <p className="mt-5 max-w-xl leading-relaxed text-gray-300 sm:text-lg">
              Compra y vende materiales académicos, encuentra recursos para tus asignaturas y
              aprende con otros estudiantes.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/productos"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-white"
              >
                Explorar productos
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>

              <Link
                href="/tutorias"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/60 px-5 font-semibold text-white transition-colors hover:bg-white/10"
              >
                Buscar tutorías
              </Link>
            </div>
          </div>

          {/* Decorative illustration */}
          <div
            aria-hidden="true"
            className="relative hidden min-h-80 items-center justify-center overflow-hidden bg-secondary-hover lg:flex"
          >
            <div className="absolute size-80 rounded-full border border-primary/20" />

            <div className="absolute size-64 rounded-full border border-primary/30" />

            <div className="relative flex size-44 items-center justify-center rounded-3xl bg-primary">
              <ShoppingBag className="size-24 text-secondary" strokeWidth={1.5} />

              <div className="absolute -top-7 -right-7 rounded-2xl border border-white/10 bg-secondary p-4 shadow-xl">
                <GraduationCap className="size-10 text-primary" />
              </div>

              <div className="absolute -bottom-5 -left-7 rounded-2xl border border-white/10 bg-secondary p-4 shadow-xl">
                <BookOpen className="size-10 text-primary" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
