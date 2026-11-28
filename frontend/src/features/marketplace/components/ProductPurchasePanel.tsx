import { Download, FileText, Info, MapPin, Package, ShoppingCart } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';

import {
  ACADEMIC_RESOURCE_LABELS,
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
      {/* Product category */}
      <p className="text-sm font-medium text-muted">{category?.name ?? 'Otros'}</p>

      {/* Product title */}
      <h1
        id="product-title"
        className="mt-3 text-2xl leading-tight font-bold tracking-tight sm:text-3xl"
      >
        {product.title}
      </h1>

      {/* Product status and type */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', status.className)}>
          {status.label}
        </span>

        <span className="text-sm text-muted">{PRODUCT_TYPE_LABELS[product.type]}</span>
      </div>

      {/* Product price */}
      <div className="mt-6">
        <p className="text-3xl font-bold tracking-tight sm:text-4xl">
          {formatCurrency(product.price)}
        </p>

        <p className="mt-1 text-xs text-muted">Pesos colombianos (COP)</p>
      </div>

      {/* Product and delivery information */}
      <div className="my-6 space-y-4 border-y border-border py-5">
        {product.type === 'physical' ? (
          <>
            {/* Physical product condition */}
            <div className="flex items-center gap-3 text-sm">
              <Package className="size-5 shrink-0 text-muted" aria-hidden="true" />

              <span>Condición: {PRODUCT_CONDITION_LABELS[product.condition]}</span>
            </div>

            {/* Campus delivery location */}
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden="true" />

              <div>
                <p className="font-semibold">Entrega presencial</p>

                <p className="mt-1 font-medium">{product.location}</p>

                <p className="mt-1 text-xs text-muted">{siteConfig.university.name}</p>

                <p className="text-xs text-muted">
                  {siteConfig.location.city}, {siteConfig.location.country}
                </p>

                <p className="mt-2 text-xs text-muted">
                  El punto de encuentro y el horario se coordinan después de confirmar la compra.
                </p>
              </div>
            </div>

            {/* Physical product stock */}
            <p className="text-sm font-medium">
              {product.stock}{' '}
              {product.stock === 1 ? 'unidad en inventario' : 'unidades en inventario'}
            </p>
          </>
        ) : (
          <>
            {/* Academic resource information */}
            <div>
              <p className="text-sm font-semibold">
                {ACADEMIC_RESOURCE_LABELS[product.resourceType]}
              </p>

              {product.academic?.subject && (
                <p className="mt-1 text-sm text-muted">{product.academic.subject}</p>
              )}
            </div>

            {/* Academic programs */}
            {product.academic?.programs?.length ? (
              <p className="text-sm text-muted">{product.academic.programs.join(', ')}</p>
            ) : null}

            {/* Digital file format */}
            <div className="flex items-center gap-3 text-sm">
              <FileText className="size-5 shrink-0 text-muted" aria-hidden="true" />

              <span>Formato {product.fileFormat}</span>
            </div>

            {/* Digital delivery */}
            <div className="flex items-start gap-3 text-sm">
              <Download className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden="true" />

              <div>
                <p className="font-medium">Descarga digital</p>

                <p className="mt-1 text-xs text-muted">
                  Podrás acceder al contenido después de confirmar el pago, sin necesidad de
                  coordinar una entrega presencial.
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Purchase actions */}
      <div className="space-y-3">
        <Button size="lg" className="w-full" disabled>
          {isAvailable ? 'Comprar ahora' : 'Producto no disponible'}
        </Button>

        <Button variant="outline" size="lg" className="w-full" disabled>
          <ShoppingCart className="size-5" aria-hidden="true" />
          Agregar al carrito
        </Button>
      </div>

      {/* Purchase information */}
      <div className="mt-5 flex items-start gap-3 rounded-lg bg-info-background p-4 text-sm text-info-foreground">
        <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />

        <p>Las compras estarán disponibles cuando habilitemos el sistema de carrito y pagos.</p>
      </div>
    </section>
  );
}
