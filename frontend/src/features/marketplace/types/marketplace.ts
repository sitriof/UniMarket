export type ProductType = 'physical' | 'digital';

export type ProductCondition = 'new' | 'like-new' | 'good' | 'fair';

export type ProductStatus = 'available' | 'reserved' | 'sold' | 'unavailable';

export type CategoryIcon =
  'book-open' | 'laptop' | 'calculator' | 'notebook-pen' | 'pencil-ruler' | 'cpu' | 'layout-grid';

export interface Category {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string;
  readonly icon: CategoryIcon;
}

export interface ProductImage {
  readonly src: string;
  readonly alt: string;
}

interface BaseProduct {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly price: number;
  readonly currency: 'COP';
  readonly categoryId: string;
  readonly status: ProductStatus;
  readonly images: readonly ProductImage[];
  readonly createdAt: string;
}

export interface PhysicalProduct extends BaseProduct {
  readonly type: 'physical';
  readonly condition: ProductCondition;
  readonly stock: number;
  readonly location: string;
}

export interface DigitalProduct extends BaseProduct {
  readonly type: 'digital';
  readonly fileFormat: 'PDF' | 'ZIP' | 'DOCX' | 'XLSX';
  readonly deliveryMethod: 'download';
}

export type Product = PhysicalProduct | DigitalProduct;

export interface ProductFilters {
  query?: string;
  category?: string;
  type?: ProductType;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'recent' | 'price-asc' | 'price-desc';
}
