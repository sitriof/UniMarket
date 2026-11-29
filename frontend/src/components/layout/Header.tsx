import { MessageLink } from '@/features/messages/MessageLink';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { ShoppingLink } from '@/features/shopping/HeaderLinks';

import { Container } from '@/components/ui/Container';
import { siteConfig } from '@/config/site';
import { AccountLink } from '@/features/auth/components/AccountLink';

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
        <div className="flex flex-wrap items-center gap-2 py-4 sm:gap-3 lg:flex-nowrap lg:gap-6">
          <div className="flex items-center gap-2">
            <MobileMenu />

            <Logo />
          </div>

          <div className="order-last w-full lg:order-none lg:flex-1">
            <SearchBar />
          </div>

          {/* Account actions */}
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <ShoppingLink kind="favorites" />

            <MessageLink />
            <AccountLink />

            <ShoppingLink kind="cart" />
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
