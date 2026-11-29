'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';

import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import { isNavigationActive } from '@/lib/navigation';

function NavigationLinks({ pathname }: { readonly pathname: string | null }) {

  return (
    <nav aria-label="Navegación principal" className="hidden items-center gap-8 lg:flex">
      {siteConfig.navigation.map((item) => {
        const isActive = isNavigationActive(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 items-center border-b-2',
              'text-sm font-medium transition-colors',
              isActive
                ? 'border-primary text-primary'
                : 'border-transparent text-white hover:text-primary',
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveNavigation() {
  const pathname = usePathname();
  return <NavigationLinks pathname={pathname} />;
}

export function Navbar() {
  return (
    <Suspense fallback={<NavigationLinks pathname={null} />}>
      <ActiveNavigation />
    </Suspense>
  );
}
