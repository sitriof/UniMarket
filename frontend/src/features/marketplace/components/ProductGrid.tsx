import { PackageSearch } from 'lucide-react';

import { cn } from '@/lib/utils';

import type { Product } from '../types/marketplace';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  readonly products: readonly Product[];
  readonly variant?: 'default' | 'catalog';
  readonly emptyTitle?: string;
  readonly emptyDescription?: string;
}

const gridVariants = {
  default: 'grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',

  catalog: 'grid-cols-1 min-[400px]:grid-cols-2 xl:grid-cols-3',
} as const;

export function ProductGrid({
  products,
  variant = 'default',
  emptyTitle = 'No encontramos productos',
  emptyDescription = 'Intenta realizar otra búsqueda o cambiar los filtros seleccionados.',
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-surface px-6 py-16 text-center">
        <PackageSearch className="size-12 text-muted" aria-hidden="true" />

        <p className="text-lg font-semibold text-foreground">{emptyTitle}</p>

        <p className="max-w-md text-sm text-muted">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <ul className={cn('grid gap-4', gridVariants[variant])}>
      {products.map((product) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
