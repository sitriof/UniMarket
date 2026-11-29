export type ProductType = 'physical' | 'digital';

export type ProductCondition = 'new' | 'like-new' | 'good' | 'fair';

export type ProductStatus = 'available' | 'reserved' | 'sold' | 'unavailable';

export type CategoryIcon =
  'book-open' | 'laptop' | 'calculator' | 'notebook-pen' | 'pencil-ruler' | 'cpu' | 'layout-grid';

export type AcademicResourceType =
  | 'class-notes'
  | 'study-guide'
  | 'solved-exercises'
  | 'practice-workshop'
  | 'mock-exam'
  | 'programming-material'
  | 'concept-map'
  | 'summary'
  | 'presentation'
  | 'other';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type DigitalFileFormat = 'PDF' | 'ZIP' | 'DOCX' | 'XLSX' | 'PPTX';

export type ProductAttributeKey =
  | 'brand'
  | 'model'
  | 'author'
  | 'publisher'
  | 'edition'
  | 'isbn'
  | 'calculatorType'
  | 'manufacturer'
  | 'reference'
  | 'technicalSpecifications'
  | 'includedAccessories'
  | 'includedComponents'
  | 'materialType'
  | 'dimensions'
  | 'additionalDetails';

export type ProductAttributes = Readonly<Partial<Record<ProductAttributeKey, string>>>;

export interface AcademicMetadata {
  readonly faculty?: string;
  readonly programs?: readonly string[];
  readonly subject?: string;
  readonly recommendedSemester?: number;
  readonly topics?: readonly string[];
  readonly difficulty?: DifficultyLevel;
}

export interface Category {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string;
  readonly icon: CategoryIcon;
  readonly attributeKeys: readonly ProductAttributeKey[];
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

  readonly academic?: AcademicMetadata;
  readonly attributes?: ProductAttributes;
}

export interface PhysicalProduct extends BaseProduct {
  readonly type: 'physical';

  readonly condition: ProductCondition;
  readonly stock: number;

  readonly campusId: string;
  readonly location: string;

  readonly deliveryMethod: 'campus-pickup';

  readonly defects?: string;
}

export interface DigitalProduct extends BaseProduct {
  readonly type: 'digital';

  readonly resourceType: AcademicResourceType;
  readonly fileFormat: DigitalFileFormat;
  readonly deliveryMethod: 'download';

  readonly language: string;

  readonly pageCount?: number;
  readonly exerciseCount?: number;
  readonly fileSizeBytes?: number;
}

export type Product = PhysicalProduct | DigitalProduct;

export interface ProductFilters {
  query?: string;
  category?: string;
  type?: ProductType;

  minPrice?: number;
  maxPrice?: number;

  faculty?: string;
  program?: string;
  subject?: string;
  semester?: number;
  resourceType?: AcademicResourceType;
  condition?: ProductCondition;

  sortBy?: 'recent' | 'price-asc' | 'price-desc';
}
