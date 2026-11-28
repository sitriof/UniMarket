'use client';

import { FileText, ImageOff } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { cn } from '@/lib/utils';

import type { ProductImage, ProductType } from '../types/marketplace';

interface ProductGalleryProps {
  readonly images: readonly ProductImage[];
  readonly title: string;
  readonly type: ProductType;
  readonly fileFormat?: string;
}

export function ProductGallery({ images, title, type, fileFormat }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectedImage = images[selectedIndex] ?? images[0];

  return (
    <section aria-label={`Galería de imágenes de ${title}`}>
      <div
        className={cn(
          'relative aspect-square overflow-hidden rounded-2xl border border-border',
          type === 'digital' ? 'bg-accent' : 'bg-surface',
        )}
      >
        {selectedImage ? (
          <Image
            src={selectedImage.src}
            alt={selectedImage.alt}
            fill
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-contain p-6"
            loading="eager"
          />
        ) : type === 'digital' ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-secondary">
            <FileText className="size-24 sm:size-32" strokeWidth={1.3} aria-hidden="true" />

            <span className="text-2xl font-bold">{fileFormat ?? 'Archivo digital'}</span>

            <span className="text-sm">Recurso académico digital</span>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-muted">
            <ImageOff className="size-20" strokeWidth={1.5} aria-hidden="true" />

            <span className="text-sm">Fotografía no disponible</span>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul className="mt-4 flex flex-wrap gap-3">
          {images.map((image, index) => (
            <li key={`${image.src}-${index}`}>
              <button
                type="button"
                aria-label={`Ver imagen ${index + 1} de ${title}`}
                aria-pressed={selectedIndex === index}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  'relative size-20 overflow-hidden rounded-lg border-2 bg-surface transition-colors',
                  selectedIndex === index
                    ? 'border-primary-hover'
                    : 'border-border hover:border-muted',
                )}
              >
                <Image src={image.src} alt="" fill sizes="80px" className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
