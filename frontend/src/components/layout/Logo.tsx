import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';

import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
}

export function Logo({ className, variant = 'light' }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name} - Inicio`}
      className={cn('inline-flex shrink-0 items-center gap-2', className)}
    >
      <ShoppingBag className="size-8 text-primary" strokeWidth={2.2} aria-hidden="true" />

      <span
        className={cn(
          'text-2xl font-bold tracking-tight',
          variant === 'light' ? 'text-white' : 'text-secondary',
        )}
      >
        Uni
        <span className={cn(variant === 'light' ? 'text-primary' : 'text-secondary')}>Market</span>
      </span>
    </Link>
  );
}
