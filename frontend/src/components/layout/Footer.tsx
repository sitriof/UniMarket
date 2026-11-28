import Link from 'next/link';

import { Container } from '@/components/ui/Container';
import { siteConfig } from '@/config/site';

import { Logo } from './Logo';

const footerSections = [
  {
    title: 'Marketplace',
    links: [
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
        href: '/nosotros',
      },
      {
        label: 'Ayuda',
        href: '/ayuda',
      },
      {
        label: 'Contacto',
        href: '/contacto',
      },
    ],
  },
  {
    title: 'Información legal',
    links: [
      {
        label: 'Términos y condiciones',
        href: '/terminos',
      },
      {
        label: 'Política de privacidad',
        href: '/privacidad',
      },
    ],
  },
] as const;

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
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-white/15 pt-6">
          <p className="text-center text-sm text-gray-300">
            © {siteConfig.copyrightYear} {siteConfig.name}. Todos los derechos reservados.
          </p>

          <p className="mt-2 text-center text-xs text-gray-400">
            Proyecto académico independiente.
          </p>
        </div>
      </Container>
    </footer>
  );
}
