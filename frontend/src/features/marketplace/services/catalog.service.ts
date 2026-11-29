import 'server-only';

import type { Prisma } from '@/generated/prisma/client';

import { expireOrders } from '@/features/orders/reservations';
import { prisma } from '@/lib/prisma';

import { mapProduct, publicProductInclude } from '../mappers/product.mapper';

import { mapCategory } from '../mappers/category.mapper';

import type { ProductFilters } from '../types/marketplace';

import { ACADEMIC_RESOURCE_LABELS, PRODUCT_CONDITION_LABELS } from '../constants/product.constants';

// ==========================================
// CONDICIONES DEL CATÁLOGO PÚBLICO
// ==========================================

export const publicProductWhere = {
  status: 'AVAILABLE',
  moderatedAt: null,
  deletedAt: null,

  category: {
    isActive: true,
  },

  seller: {
    status: 'ACTIVE',
  },

  OR: [
    {
      type: 'PHYSICAL',
      stock: {
        gt: 0,
      },
    },
    {
      type: 'DIGITAL',
      files: {
        some: {},
      },
    },
  ],
} satisfies Prisma.ProductWhereInput;

function normalizeText(value: string) {
  return value
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-CO');
}

function uniqueSorted(values: string[]) {
  const unique = new Map<string, string>();

  for (const value of values) {
    const key = normalizeText(value);

    if (key && !unique.has(key)) {
      unique.set(key, value);
    }
  }

  return Array.from(unique.values()).sort((a, b) => a.localeCompare(b, 'es-CO'));
}

// ==========================================
// CATEGORÍAS
// ==========================================

export async function getCategories() {
  const categories = await prisma.category.findMany({
    where: {
      isActive: true,
    },

    orderBy: {
      name: 'asc',
    },
  });

  return categories.map(mapCategory);
}

export async function getCategoryById(id: string) {
  const category = await prisma.category.findFirst({
    where: {
      id,
      isActive: true,
    },
  });

  return category ? mapCategory(category) : undefined;
}

export async function getCategoryBySlug(slug: string) {
  const category = await prisma.category.findFirst({
    where: {
      slug,
      isActive: true,
    },
  });

  return category ? mapCategory(category) : undefined;
}

// ==========================================
// CONSULTAR PRODUCTO INDIVIDUAL
// ==========================================

export async function getProductBySlug(slug: string) {
  await expireOrders();
  const product = await prisma.product.findFirst({
    where: {
      ...publicProductWhere,
      slug,
    },

    include: publicProductInclude,
  });

  return product ? mapProduct(product) : undefined;
}

// ==========================================
// PROGRAMAS ACADÉMICOS
// ==========================================

export async function getAcademicPrograms() {
  const products = await prisma.product.findMany({
    where: publicProductWhere,

    select: {
      academicProgramName: true,
      academicSubjectName: true,
      academicProgram: {
        select: {
          name: true,
        },
      },

      subject: {
        select: {
          academicProgram: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  const names = products
    .map((product) => product.academicProgramName || product.academicProgram?.name || product.subject?.academicProgram.name)
    .filter((name): name is string => typeof name === 'string');

  return uniqueSorted(names);
}

// ==========================================
// ASIGNATURAS
// ==========================================

export async function getAcademicSubjects(program?: string) {
  const products = await prisma.product.findMany({
    where: publicProductWhere,

    select: {
      academicProgramName: true,
      academicSubjectName: true,
      academicProgram: {
        select: {
          name: true,
        },
      },

      subject: {
        select: {
          name: true,

          academicProgram: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  const names = products
    .filter((product) => {
      if (!program) return true;

      const programName =
        product.academicProgramName || product.academicProgram?.name || product.subject?.academicProgram.name || '';

      return normalizeText(programName) === normalizeText(program);
    })
    .map((product) => product.academicSubjectName || product.subject?.name)
    .filter((name): name is string => typeof name === 'string');

  return uniqueSorted(names);
}

// ==========================================
// CATÁLOGO, BÚSQUEDA Y FILTROS
// ==========================================

export async function getProducts(filters: ProductFilters = {}) {
  await expireOrders();
  const conditions: Prisma.ProductWhereInput[] = [publicProductWhere];

  if (filters.category) {
    conditions.push({
      category: {
        slug: filters.category,
      },
    });
  }

  if (filters.type) {
    conditions.push({
      type: filters.type === 'physical' ? 'PHYSICAL' : 'DIGITAL',
    });
  }

  if (filters.minPrice !== undefined) {
    conditions.push({
      price: {
        gte: filters.minPrice,
      },
    });
  }

  if (filters.maxPrice !== undefined) {
    conditions.push({
      price: {
        lte: filters.maxPrice,
      },
    });
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    filters.sortBy === 'price-asc'
      ? { price: 'asc' }
      : filters.sortBy === 'price-desc'
        ? { price: 'desc' }
        : { createdAt: 'desc' };

  const databaseProducts = await prisma.product.findMany({
    where: {
      AND: conditions,
    },

    include: {
      ...publicProductInclude,

      category: {
        select: {
          name: true,
        },
      },
    },

    orderBy: [orderBy, { id: 'asc' }],
  });

  const queryTerms = normalizeText(filters.query ?? '')
    .split(/\s+/)
    .filter(Boolean);

  return databaseProducts
    .map((record) => ({
      product: mapProduct(record),
      categoryName: record.category.name,
    }))

    .filter(({ product, categoryName }) => {
      if (filters.faculty && !normalizeText(product.academic?.faculty ?? '').includes(normalizeText(filters.faculty))) return false;
      if (filters.program) {
        const programs = product.academic?.programs ?? [];

        const matchesProgram = programs.some(
          (program) => normalizeText(program).includes(normalizeText(filters.program ?? '')),
        );

        if (!matchesProgram) return false;
      }

      if (filters.subject) {
        const subject = product.academic?.subject ?? '';

        if (!normalizeText(subject).includes(normalizeText(filters.subject))) {
          return false;
        }
      }

      if (
        filters.semester !== undefined &&
        product.academic?.recommendedSemester !== filters.semester
      ) {
        return false;
      }

      if (filters.resourceType) {
        if (product.type !== 'digital' || product.resourceType !== filters.resourceType) {
          return false;
        }
      }

      if (filters.condition) {
        if (product.type !== 'physical' || product.condition !== filters.condition) {
          return false;
        }
      }

      if (queryTerms.length === 0) {
        return true;
      }

      const specificFields =
        product.type === 'physical'
          ? [
              'Producto físico',
              product.condition,

              PRODUCT_CONDITION_LABELS[product.condition],

              product.location,
              product.defects ?? '',
            ]
          : [
              'Recurso digital',
              product.resourceType,

              ACADEMIC_RESOURCE_LABELS[product.resourceType],

              product.fileFormat,
              product.language,
            ];

      const searchableContent = normalizeText(
        [
          product.title,
          product.description,
          categoryName,

          product.academic?.faculty ?? '',
          ...(product.academic?.programs ?? []),

          product.academic?.subject ?? '',

          ...(product.academic?.topics ?? []),

          ...Object.values(product.attributes ?? {}),

          ...specificFields,
        ].join(' '),
      );

      return queryTerms.every((term) => searchableContent.includes(term));
    })

    .map(({ product }) => product);
}

// ==========================================
// PRODUCTOS RECIENTES
// ==========================================

export async function getRecentProducts(limit = 8) {
  await expireOrders();
  const products = await prisma.product.findMany({
    where: publicProductWhere,

    include: publicProductInclude,

    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],

    take: Math.min(Math.max(Math.trunc(limit), 1), 100),
  });

  return products.map(mapProduct);
}

// ==========================================
// PRODUCTOS RELACIONADOS
// ==========================================

export async function getRelatedProducts(productId: string, categoryId: string, limit = 4) {
  await expireOrders();
  const products = await prisma.product.findMany({
    where: {
      ...publicProductWhere,

      categoryId,

      id: {
        not: productId,
      },
    },

    include: publicProductInclude,

    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],

    take: Math.min(Math.max(Math.trunc(limit), 1), 100),
  });

  return products.map(mapProduct);
}
