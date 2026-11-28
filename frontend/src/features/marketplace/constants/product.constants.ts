import type {
  AcademicResourceType,
  DifficultyLevel,
  ProductCondition,
  ProductStatus,
  ProductType,
} from '../types/marketplace';

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  physical: 'Producto físico',
  digital: 'Producto digital',
};

export const PRODUCT_CONDITION_LABELS: Record<ProductCondition, string> = {
  new: 'Nuevo',
  'like-new': 'Usado - Como nuevo',
  good: 'Usado - Buen estado',
  fair: 'Usado - Estado aceptable',
};

interface ProductStatusConfig {
  readonly label: string;
  readonly className: string;
}

export const PRODUCT_STATUS_CONFIG: Record<ProductStatus, ProductStatusConfig> = {
  available: {
    label: 'Disponible',
    className: 'bg-success-background text-success-foreground',
  },
  reserved: {
    label: 'Reservado',
    className: 'bg-warning-background text-warning-foreground',
  },
  sold: {
    label: 'Vendido',
    className: 'bg-error-background text-error-foreground',
  },
  unavailable: {
    label: 'No disponible',
    className: 'bg-background text-foreground',
  },
};

export const ACADEMIC_RESOURCE_LABELS: Record<AcademicResourceType, string> = {
  'class-notes': 'Apuntes de clase',
  'study-guide': 'Guía de estudio',
  'solved-exercises': 'Ejercicios resueltos',
  'practice-workshop': 'Taller explicativo',
  'mock-exam': 'Simulacro de examen',
  'programming-material': 'Material de programación',
  'concept-map': 'Mapa conceptual',
  summary: 'Resumen académico',
  presentation: 'Presentación',
  other: 'Otro recurso académico',
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  beginner: 'Básico',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
};

export const DELIVERY_METHOD_LABELS = {
  'campus-pickup': 'Entrega presencial en el campus',
  download: 'Descarga digital',
} as const;
