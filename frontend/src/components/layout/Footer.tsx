import Link from 'next/link';
import { AnalyticsPreferences } from '@/features/analytics/Tracker';

import { Container } from '@/components/ui/Container';
import { siteConfig } from '@/config/site';

import { Logo } from './Logo';

const footerSections = [
  {
    title: 'Marketplace',
    links: [
      { label: 'Promociones', href: '/promociones' },
      {
        label: 'Productos',
        href: '/productos',
      },
      {
        label: 'Categorías',
        href: '/categorias',
      },
      {
        label: 'Publicar producto',
        href: '/publicar',
      },
      {
        label: 'Tutorías',
        href: '/tutorias',
      },
    ],
  },
  {
    title: 'UniMarket',
    links: [
      {
        label: 'Sobre nosotros',
        href: '/informacion/nosotros',
      },
      {
        label: 'Ayuda',
        href: '/informacion/ayuda',
      },
      {
        label: 'Contacto',
        href: '/informacion/contacto',
      },
      { label: 'Soporte y reportes', href: '/mi-cuenta/soporte' },
    ],
  },
  {
    title: 'Información legal',
    links: [
      {
        label: 'Términos y condiciones',
        href: '/informacion/terminos',
      },
      {
        label: 'Política de privacidad',
        href: '/informacion/privacidad',
      },
      {
        label: 'Pagos, entregas y cancelaciones',
        href: '/informacion/pagos-entregas',
      },
      {
        label: 'Cambios, devoluciones y garantías',
        href: '/informacion/cambios-devoluciones',
      },
      {
        label: 'Normas de la comunidad',
        href: '/informacion/uso-aceptable',
      },
    ],
  },
] as const;

function ExternalLinkIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13 5h6v6M19 5l-9 9" />
      <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="bg-secondary text-white">
      <Container className="py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-gray-300">
              {siteConfig.description}
            </p>

            <div className="mt-4 space-y-1 text-sm text-gray-300">
              <p>{siteConfig.university.name}</p>

              <p>Sede {siteConfig.campus.name}</p>

              <p>
                {siteConfig.location.city}, {siteConfig.location.country}.
              </p>
            </div>
          </div>

          {footerSections.map((section) => (
            <div key={section.title}>
              <h2 className="mb-4 font-semibold text-primary">{section.title}</h2>

              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-300 transition-colors hover:text-primary hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                {section.title === 'Información legal' && (
                  <li className="border-t border-white/15 pt-3">
                    <a
                      href={siteConfig.externalLinks.consumerProtection.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-2 rounded-sm text-sm font-semibold text-primary underline decoration-primary/60 underline-offset-4 transition-colors hover:text-white focus-visible:outline-primary"
                    >
                      <span>{siteConfig.externalLinks.consumerProtection.label}</span>
                      <span className="mt-1">
                        <ExternalLinkIcon />
                      </span>
                      <span className="sr-only"> (abre en una pestaña nueva)</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>

        <nav
          aria-label="Redes sociales de UniMarket"
          className="mt-10 flex flex-col gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <h2 className="font-semibold text-primary">Síguenos en redes sociales</h2>
          <ul className="flex flex-wrap gap-2 sm:gap-3">
            {siteConfig.externalLinks.social.map((social) => (
              <li key={social.href}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-medium text-gray-200 transition-colors hover:border-primary hover:text-primary focus-visible:outline-primary"
                >
                  {social.label}
                  <ExternalLinkIcon />
                  <span className="sr-only"> (abre en una pestaña nueva)</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 border-t border-white/15 pt-6">
          <p className="text-center text-sm text-gray-300">
            © {siteConfig.copyrightYear} {siteConfig.name}. Todos los derechos reservados.
          </p>

          <div className="mt-3 text-center">
            <AnalyticsPreferences />
          </div>
          <p className="mt-2 text-center text-xs text-gray-400">
            Proyecto académico independiente.
          </p>
        </div>
      </Container>
    </footer>
  );
}
