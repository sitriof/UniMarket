import { Menu, Plus } from 'lucide-react';
import Link from 'next/link';

import { siteConfig } from '@/config/site';

export function MobileMenu() {
  return (
    <details className="relative lg:hidden">
      <summary
        aria-label="Menú de navegación"
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg text-white hover:bg-secondary-hover [&::-webkit-details-marker]:hidden"
      >
        <Menu className="size-6" aria-hidden="true" />
      </summary>

      <nav
        aria-label="Navegación móvil"
        className="absolute top-full left-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-border bg-surface p-2 text-foreground shadow-lg"
      >
        {siteConfig.navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-11 items-center rounded-lg px-4 text-sm font-medium hover:bg-background"
          >
            {item.label}
          </Link>
        ))}

        <div className="my-2 border-t border-border" />

        <Link
          href="/publicar"
          className="flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          <Plus className="size-4" aria-hidden="true" />
          Publicar producto
        </Link>
      </nav>
    </details>
  );
}
