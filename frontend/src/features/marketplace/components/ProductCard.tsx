import {productRating} from '@/features/reviews/service';
import {Rating} from '@/features/reviews/Rating';
import { Download, FileText, ImageOff, MapPin, Package } from 'lucide-react';
import Image from 'next/image';
import { FavoriteButton } from '@/features/shopping/Actions';
import Link from 'next/link';

import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';

import {
  ACADEMIC_RESOURCE_LABELS,
  PRODUCT_CONDITION_LABELS,
  PRODUCT_STATUS_CONFIG,
  PRODUCT_TYPE_LABELS,
} from '../constants/product.constants';

import { getCategoryById } from '../services/marketplace.service';
import type { Product } from '../types/marketplace';

interface ProductCardProps {
  readonly product: Product;
}

export async function ProductCard({ product }: ProductCardProps) {
  const [category, rating] = await Promise.all([getCategoryById(product.categoryId), productRating(product.id)]);
  const image = product.images[0];
  const status = PRODUCT_STATUS_CONFIG[product.status];

  const isDigital = product.type === 'digital';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-shadow hover:shadow-md">
      <div className="relative">
      {/* Product image */}
      <Link
        href={`/productos/${product.slug}`}
        aria-label={`Ver detalles de ${product.title}`}
        tabIndex={-1}
        className={cn(
          'relative block aspect-square overflow-hidden',
          isDigital ? 'bg-accent' : 'bg-background',
        )}
      >
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            unoptimized
            sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
            className="object-contain p-4"
          />
        ) : isDigital ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-secondary">
            <FileText className="size-14" strokeWidth={1.5} aria-hidden="true" />

            <span className="text-xs font-semibold">{product.fileFormat}</span>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted">
            <ImageOff className="size-10" aria-hidden="true" />

            <span className="text-xs">Sin fotografía</span>
          </div>
        )}

        {/* Availability */}
        <span
          className={cn(
            'absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-medium',
            status.className,
          )}
        >
          {status.label}
        </span>
      </Link>

      <div className="absolute right-2 top-2"><FavoriteButton productId={product.id} /></div>
      </div>
      {/* Product information */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium text-muted">{category?.name ?? 'Otros'}</p>

        <h3 className="line-clamp-2 text-sm font-semibold text-foreground sm:text-base">
          <Link href={`/productos/${product.slug}`} className="hover:underline">
            {product.title}
          </Link>
        </h3>

        <p className="text-xl font-bold text-foreground sm:text-2xl">
          {formatCurrency(product.price)}
        </p>

        <Rating average={rating._avg.rating} count={rating._count.rating} label="Producto"/>
        <p className="text-xs text-muted">
          {product.type === 'physical'
            ? PRODUCT_CONDITION_LABELS[product.condition]
            : `${ACADEMIC_RESOURCE_LABELS[product.resourceType]} · ${product.fileFormat}`}
        </p>

        {product.academic?.subject && (
          <p className="line-clamp-2 text-xs font-medium text-muted">{product.academic.subject}</p>
        )}

        {/* Delivery information */}
        <div className="mt-auto flex items-center gap-1.5 pt-3 text-xs text-muted">
          {product.type === 'physical' ? (
            <>
              <MapPin className="size-4 shrink-0" aria-hidden="true" />

              <span>{product.location}</span>
            </>
          ) : (
            <>
              <Download className="size-4 shrink-0" aria-hidden="true" />

              <span>Descarga digital</span>
            </>
          )}
        </div>

        {/* Product type */}
        <div className="mt-2 flex items-center gap-2 border-t border-border pt-3 text-xs font-medium text-foreground">
          {isDigital ? (
            <FileText className="size-4 shrink-0" aria-hidden="true" />
          ) : (
            <Package className="size-4 shrink-0" aria-hidden="true" />
          )}

          {PRODUCT_TYPE_LABELS[product.type]}
        </div>
      </div>
    </article>
  );
}
