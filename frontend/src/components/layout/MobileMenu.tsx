'use client';

import { Suspense, useEffect, useRef } from 'react';
import { Menu, Plus } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { siteConfig } from '@/config/site';
import { isNavigationActive } from '@/lib/navigation';

function MenuContent({ pathname }: { pathname: string | null }) {
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  function close() { if (details.current) details.current.open = false; }

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !details.current?.contains(event.target)) close();
    }
    // Also close after browser Back/Forward and when switching to the desktop layout.
    const desktop = window.matchMedia('(min-width: 1024px)');
    function resize() { if (desktop.matches) close(); }
    document.addEventListener('pointerdown', outside);
    window.addEventListener('popstate', close);
    desktop.addEventListener('change', resize);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('popstate', close);
      desktop.removeEventListener('change', resize);
    };
  }, []);
  useEffect(() => { close(); }, [pathname]);

  return (
    <details ref={details} className="relative lg:hidden"
      onKeyDown={event => { if (event.key === 'Escape' && details.current?.open) { event.preventDefault(); close(); summary.current?.focus(); } }}
      onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close(); }}>
      <summary ref={summary} aria-label="Menú de navegación"
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg text-white hover:bg-secondary-hover [&::-webkit-details-marker]:hidden">
        <Menu className="size-6" aria-hidden="true" />
      </summary>
      <nav aria-label="Navegación móvil" className="absolute left-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border bg-surface p-2 text-foreground shadow-lg">
        {siteConfig.navigation.map(item => {
          const active = isNavigationActive(pathname, item.href);
          return <Link key={item.href} href={item.href} onNavigate={close} aria-current={active ? 'page' : undefined}
            className={`flex min-h-11 items-center rounded-lg px-4 text-sm font-medium ${active ? 'bg-accent font-semibold text-secondary' : 'hover:bg-background'}`}>{item.label}</Link>;
        })}
        <div className="my-2 border-t border-border" />
        <Link href="/publicar" onNavigate={close} className="flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary-hover">
          <Plus className="size-4" aria-hidden="true" /> Publicar producto
        </Link>
      </nav>
    </details>
  );
}
function ActiveMenu() { return <MenuContent pathname={usePathname()} />; }
export function MobileMenu() { return <Suspense fallback={<MenuContent pathname={null} />}><ActiveMenu /></Suspense>; }
