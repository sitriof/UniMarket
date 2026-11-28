import { Download, Info, MapPin, Package, ShoppingCart } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';

import {
  PRODUCT_CONDITION_LABELS,
  PRODUCT_STATUS_CONFIG,
  PRODUCT_TYPE_LABELS,
} from '../constants/product.constants';

import type { Category, Product } from '../types/marketplace';

interface ProductPurchasePanelProps {
  readonly product: Product;
  readonly category?: Category;
}

export function ProductPurchasePanel({ product, category }: ProductPurchasePanelProps) {
  const status = PRODUCT_STATUS_CONFIG[product.status];

  const isAvailable =
    product.status === 'available' && (product.type === 'digital' || product.stock > 0);

  return (
    <section
      aria-labelledby="product-title"
      className="rounded-2xl border border-border bg-surface p-5 sm:p-8"
    >
      <p className="text-sm font-medium text-muted">{category?.name ?? 'Otros'}</p>

      <h1
        id="product-title"
        className="mt-3 text-2xl leading-tight font-bold tracking-tight sm:text-3xl"
      >
        {product.title}
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', status.className)}>
          {status.label}
        </span>

        <span className="text-sm text-muted">{PRODUCT_TYPE_LABELS[product.type]}</span>
      </div>

      <div className="mt-6">
        <p className="text-3xl font-bold tracking-tight sm:text-4xl">
          {formatCurrency(product.price)}
        </p>

        <p className="mt-1 text-xs text-muted">Pesos colombianos (COP)</p>
      </div>

      <div className="my-6 space-y-4 border-y border-border py-5">
        {product.type === 'physical' ? (
          <>
            <div className="flex items-center gap-3 text-sm">
              <Package className="size-5 shrink-0 text-muted" aria-hidden="true" />

              <span>Condición: {PRODUCT_CONDITION_LABELS[product.condition]}</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <MapPin className="size-5 shrink-0 text-muted" aria-hidden="true" />

              <span>{product.location}</span>
            </div>

            <p className="text-sm font-medium">
              {product.stock}{' '}
              {product.stock === 1 ? 'unidad en inventario' : 'unidades en inventario'}
            </p>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3 text-sm">
              <Package className="size-5 shrink-0 text-muted" aria-hidden="true" />

              <span>Formato {product.fileFormat}</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Download className="size-5 shrink-0 text-muted" aria-hidden="true" />

              <span>Entrega mediante descarga digital</span>
            </div>
          </>
        )}
      </div>

      <div className="space-y-3">
        <Button size="lg" className="w-full" disabled>
          {isAvailable ? 'Comprar ahora' : 'Producto no disponible'}
        </Button>

        <Button variant="outline" size="lg" className="w-full" disabled>
          <ShoppingCart className="size-5" aria-hidden="true" />
          Agregar al carrito
        </Button>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-lg bg-info-background p-4 text-sm text-info-foreground">
        <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

        <p>Las compras estarán disponibles cuando habilitemos el sistema de carrito y pagos.</p>
      </div>
    </section>
  );
}
