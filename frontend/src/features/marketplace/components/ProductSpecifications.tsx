import {
  PRODUCT_CONDITION_LABELS,
  PRODUCT_STATUS_CONFIG,
  PRODUCT_TYPE_LABELS,
} from '../constants/product.constants';

import type { Product } from '../types/marketplace';

interface ProductSpecificationsProps {
  readonly product: Product;
}

export function ProductSpecifications({ product }: ProductSpecificationsProps) {
  const specifications = [
    {
      label: 'Tipo de producto',
      value: PRODUCT_TYPE_LABELS[product.type],
    },
    {
      label: 'Disponibilidad',
      value: PRODUCT_STATUS_CONFIG[product.status].label,
    },
    ...(product.type === 'physical'
      ? [
          {
            label: 'Condición',
            value: PRODUCT_CONDITION_LABELS[product.condition],
          },
          {
            label: 'Unidades en inventario',
            value: String(product.stock),
          },
          {
            label: 'Ubicación',
            value: product.location,
          },
          {
            label: 'Método de entrega',
            value: 'Entrega presencial',
          },
        ]
      : [
          {
            label: 'Formato del archivo',
            value: product.fileFormat,
          },
          {
            label: 'Método de entrega',
            value: 'Descarga digital',
          },
        ]),
  ];

  return (
    <section
      aria-labelledby="product-specifications-heading"
      className="rounded-xl border border-border bg-surface p-5 sm:p-8"
    >
      <h2 id="product-specifications-heading" className="mb-6 text-xl font-bold sm:text-2xl">
        Características del producto
      </h2>

      <dl className="overflow-hidden rounded-lg border border-border">
        {specifications.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 border-b border-border px-4 py-3 text-sm last:border-b-0 even:bg-background sm:px-6"
          >
            <dt className="font-medium text-muted">{item.label}</dt>

            <dd className="wrap-anywhere font-medium text-foreground">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
