import { ListChecks } from 'lucide-react';
import { siteConfig } from '@/config/site';

import { PRODUCT_ATTRIBUTE_LABELS } from '../constants/attribute.constants';

import {
  ACADEMIC_RESOURCE_LABELS,
  DELIVERY_METHOD_LABELS,
  DIFFICULTY_LABELS,
  PRODUCT_CONDITION_LABELS,
  PRODUCT_STATUS_CONFIG,
  PRODUCT_TYPE_LABELS,
} from '../constants/product.constants';

import { getCategoryById } from '../services/marketplace.service';

import type { Product } from '../types/marketplace';

interface ProductSpecificationsProps {
  readonly product: Product;
}

interface Specification {
  readonly label: string;
  readonly value: string;
}

interface SpecificationGroupProps {
  readonly id: string;
  readonly title: string;
  readonly specifications: readonly Specification[];
}

function SpecificationGroup({ id, title, specifications }: SpecificationGroupProps) {
  if (specifications.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby={id} className="min-w-0 rounded-2xl border border-border bg-background p-4 sm:p-5">
      <h3 id={id} className="mb-4 text-base font-bold">
        {title}
      </h3>

      <dl className="overflow-hidden rounded-xl border border-border bg-surface">
        {specifications.map((item) => (
          <div
            key={item.label}
            className="grid gap-1 border-b border-border px-3 py-3 text-sm last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-3"
          >
            <dt className="font-medium text-muted">{item.label}</dt>

            <dd className="wrap-anywhere font-medium text-foreground">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export async function ProductSpecifications({ product }: ProductSpecificationsProps) {
  const category = await getCategoryById(product.categoryId);
  const generalSpecifications: Specification[] = [
    {
      label: 'Tipo de producto',
      value: PRODUCT_TYPE_LABELS[product.type],
    },
    {
      label: 'Categoría',
      value: category?.name ?? 'Otros',
    },
  ];

  const academicSpecifications: Specification[] = [];

  const deliverySpecifications: Specification[] = [
    {
      label: 'Disponibilidad',
      value: PRODUCT_STATUS_CONFIG[product.status].label,
    },
    {
      label: 'Método de entrega',
      value: DELIVERY_METHOD_LABELS[product.deliveryMethod],
    },
  ];

  // Category-specific attributes
  for (const key of category?.attributeKeys ?? []) {
    const value = product.attributes?.[key];

    if (value?.trim()) {
      generalSpecifications.push({
        label: PRODUCT_ATTRIBUTE_LABELS[key],
        value,
      });
    }
  }

  // Physical product specifications
  if (product.type === 'physical') {
    generalSpecifications.push({
      label: 'Condición',
      value: PRODUCT_CONDITION_LABELS[product.condition],
    });

    if (product.defects?.trim()) {
      generalSpecifications.push({
        label: 'Defectos o daños declarados',
        value: product.defects,
      });
    }

    deliverySpecifications.push(
      {
        label: 'Unidades en inventario',
        value: String(product.stock),
      },
      {
        label: 'Universidad',
        value: siteConfig.university.name,
      },
      {
        label: 'Sede de entrega',
        value:
          product.campusId === siteConfig.campus.id ? siteConfig.campus.name : product.location,
      },
      {
        label: 'Ciudad',
        value: siteConfig.location.city,
      },
    );
  }

  // Digital product specifications
  if (product.type === 'digital') {
    generalSpecifications.push(
      {
        label: 'Formato del archivo',
        value: product.fileFormat,
      },
      {
        label: 'Idioma',
        value: product.language,
      },
    );

    if (product.pageCount !== undefined) {
      generalSpecifications.push({
        label: 'Número de páginas',
        value: String(product.pageCount),
      });
    }

    if (product.fileSizeBytes !== undefined) {
      generalSpecifications.push({
        label: 'Tamaño del archivo',
        value: `${new Intl.NumberFormat('es-CO', {
          maximumFractionDigits: 2,
        }).format(product.fileSizeBytes / 1_000_000)} MB`,
      });
    }

    academicSpecifications.push({
      label: 'Tipo de recurso',
      value: ACADEMIC_RESOURCE_LABELS[product.resourceType],
    });

    if (product.exerciseCount !== undefined) {
      academicSpecifications.push({
        label: 'Ejercicios resueltos',
        value: String(product.exerciseCount),
      });
    }

    deliverySpecifications.push({
      label: 'Acceso al contenido',
      value: 'Después de confirmar el pago',
    });
  }

  // Academic metadata
  const academic = product.academic;

  if (academic?.faculty) academicSpecifications.push({label: 'Facultad',value:academic.faculty});

  if (academic?.programs?.length) {
    academicSpecifications.push({
      label: 'Programas académicos',
      value: academic.programs.join(', '),
    });
  }

  if (academic?.subject) {
    academicSpecifications.push({
      label: 'Asignatura',
      value: academic.subject,
    });
  }

  if (academic?.recommendedSemester !== undefined) {
    academicSpecifications.push({
      label: 'Semestre recomendado',
      value: String(academic.recommendedSemester),
    });
  }

  if (academic?.topics?.length) {
    academicSpecifications.push({
      label: 'Temáticas',
      value: academic.topics.join(', '),
    });
  }

  if (academic?.difficulty) {
    academicSpecifications.push({
      label: 'Nivel de dificultad',
      value: DIFFICULTY_LABELS[academic.difficulty],
    });
  }

  return (
    <section
      aria-labelledby="product-specifications-heading"
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7"
    >
      <div className="mb-5 flex items-center gap-3"><div className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent"><ListChecks className="size-5"/></div><div><h2 id="product-specifications-heading" className="text-xl font-bold">Características del producto</h2><p className="text-xs text-muted">Detalles técnicos, académicos y de entrega.</p></div></div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <SpecificationGroup
          id="general-specifications"
          title="Información general"
          specifications={generalSpecifications}
        />

        <SpecificationGroup
          id="academic-specifications"
          title="Información académica"
          specifications={academicSpecifications}
        />

        <SpecificationGroup
          id="delivery-specifications"
          title="Entrega y disponibilidad"
          specifications={deliverySpecifications}
        />
      </div>
    </section>
  );
}
