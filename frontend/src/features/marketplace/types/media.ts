import type { ProductType, ProductStatus, DigitalFileFormat } from '@/generated/prisma/enums';

export interface ManagedProductImage {
  id: string;
  url: string;
  alt: string | null;
  position: number;
}

export interface ManagedDigitalFile {
  id: string;
  originalName: string;
  sizeBytes: number;
  mimeType: string;
  createdAt: string;
}

export interface ManagedProductMedia {
  id: string;
  title: string;
  slug: string;
  type: ProductType;
  status: ProductStatus;
  fileFormat: DigitalFileFormat | null;
  images: ManagedProductImage[];
  files: ManagedDigitalFile[];
}
