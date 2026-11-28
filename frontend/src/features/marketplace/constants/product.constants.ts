import type { ProductCondition, ProductStatus, ProductType } from '../types/marketplace';

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  physical: 'Producto físico',
  digital: 'Producto digital',
};

export const PRODUCT_CONDITION_LABELS: Record<ProductCondition, string> = {
  new: 'Nuevo',
  'like-new': 'Como nuevo',
  good: 'Buen estado',
  fair: 'Estado aceptable',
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
