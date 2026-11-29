import type { ReactNode } from 'react';

import { GraduationCap, CheckCircle2 } from 'lucide-react';

import { Container } from '@/components/ui/Container';

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

const benefits = [
  'Encuentra recursos académicos.',
  'Genera ingresos con tus conocimientos.',
  'Conecta con otros estudiantes.',
  'Compra y vende dentro de tu comunidad.',
];

export function AuthLayout({ title, description, children }: AuthLayoutProps) {
  return (
    <section className="bg-background py-10 lg:py-16">
      <Container>
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-border bg-surface shadow-sm lg:grid-cols-2">
          <aside className="hidden flex-col justify-center bg-secondary p-12 text-secondary-foreground lg:flex">
            <GraduationCap className="mb-8 size-16 text-primary" aria-hidden="true" />

            <h2 className="text-4xl font-bold leading-tight text-primary">
              Compra, vende y aprende en comunidad.
            </h2>

            <p className="mt-4 text-gray-300">
              El marketplace universitario pensado para estudiantes de la Universidad de Cartagena.
            </p>

            <ul className="mt-8 space-y-4">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3">
                  <CheckCircle2 className="size-5 shrink-0 text-primary" aria-hidden="true" />

                  <span className="text-sm">{benefit}</span>
                </li>
              ))}
            </ul>
          </aside>

          <div className="p-6 sm:p-10 lg:p-12">
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>

            <p className="mt-2 text-sm text-muted">{description}</p>

            <div className="mt-8">{children}</div>
          </div>
        </div>
      </Container>
    </section>
  );
}
