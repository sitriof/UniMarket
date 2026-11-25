import { Heart, Plus, ShoppingCart, UserRound } from 'lucide-react';
import Link from 'next/link';

import { Container } from '@/components/ui/Container';
import { siteConfig } from '@/config/site';

import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { Navbar } from './Navbar';
import { SearchBar } from './SearchBar';

export function Header() {
  return (
    <header className="bg-secondary text-white">
      {/* Announcement bar */}
      <div className="bg-primary px-4 py-2 text-center text-xs font-semibold text-primary-foreground sm:text-sm">
        {siteConfig.slogan}
      </div>

      {/* Main header */}
      <Container>
        <div className="flex flex-wrap items-center gap-3 py-4 lg:flex-nowrap lg:gap-8">
          <div className="flex items-center gap-2">
            <MobileMenu />

            <Logo />
          </div>

          <div className="order-last w-full lg:order-none lg:flex-1">
            <SearchBar />
          </div>

          {/* Account actions */}
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
            <Link
              href="/favoritos"
              aria-label="Mis favoritos"
              className="hidden size-11 items-center justify-center rounded-lg hover:bg-secondary-hover sm:flex"
            >
              <Heart className="size-5" aria-hidden="true" />
            </Link>

            <Link
              href="/iniciar-sesion"
              aria-label="Mi cuenta"
              className="flex size-11 items-center justify-center rounded-lg hover:bg-secondary-hover"
            >
              <UserRound className="size-5" aria-hidden="true" />
            </Link>

            <Link
              href="/carrito"
              aria-label="Carrito de compras"
              className="flex size-11 items-center justify-center rounded-lg text-primary hover:bg-secondary-hover"
            >
              <ShoppingCart className="size-6" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Container>

      {/* Desktop navigation */}
      <div className="hidden border-t border-white/10 lg:block">
        <Container className="flex items-center justify-between py-1">
          <Navbar />

          <Link
            href="/publicar"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-white"
          >
            <Plus className="size-4" aria-hidden="true" />
            Publicar producto
          </Link>
        </Container>
      </div>
    </header>
  );
}
