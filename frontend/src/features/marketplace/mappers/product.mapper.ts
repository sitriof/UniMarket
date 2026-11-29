import type { Prisma } from '@/generated/prisma/client';

import { siteConfig } from '@/config/site';

import type {
  Product,
  ProductCondition,
  ProductAttributes,
  AcademicMetadata,
  AcademicResourceType,
  DifficultyLevel,
} from '../types/marketplace';

export const publicProductInclude = {
  images: {
    orderBy: {
      position: 'asc',
    },
  },

  files: {
    select: {
      sizeBytes: true,
    },
    take: 1,
  },

  academicProgram: {
    select: {
      name: true,
    },
  },

  subject: {
    select: {
      name: true,
      semester: true,
      academicProgram: {
        select: {
          name: true,
        },
      },
    },
  },
} satisfies Prisma.ProductInclude;

export type DatabaseProduct = Prisma.ProductGetPayload<{
  include: typeof publicProductInclude;
}>;

const conditionMap = {
  NEW: 'new',
  LIKE_NEW: 'like-new',
  GOOD: 'good',
  FAIR: 'fair',
} as const satisfies Record<string, ProductCondition>;

const resourceTypeMap = {
  CLASS_NOTES: 'class-notes',
  STUDY_GUIDE: 'study-guide',
  SOLVED_EXERCISES: 'solved-exercises',
  PRACTICE_WORKSHOP: 'practice-workshop',
  MOCK_EXAM: 'mock-exam',
  PROGRAMMING_MATERIAL: 'programming-material',
  CONCEPT_MAP: 'concept-map',
  SUMMARY: 'summary',
  PRESENTATION: 'presentation',
  OTHER: 'other',
} as const satisfies Record<string, AcademicResourceType>;

const difficultyMap = {
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  ADVANCED: 'advanced',
} as const satisfies Record<string, DifficultyLevel>;

const statusMap = {
  DRAFT: 'unavailable',
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  SOLD: 'sold',
  UNAVAILABLE: 'unavailable',
} as const;

function mapAttributes(value: Prisma.JsonValue | null): ProductAttributes {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  const entries = Object.entries(value).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string',
  );

  return Object.fromEntries(entries) as ProductAttributes;
}

export function mapProduct(product: DatabaseProduct): Product {
  const programName = product.academicProgramName || product.academicProgram?.name || product.subject?.academicProgram.name;

  const academic: AcademicMetadata = {
    programs: programName ? [programName] : undefined,

    faculty: product.academicFacultyName || undefined,
    subject: product.academicSubjectName || product.subject?.name, 

    recommendedSemester: product.recommendedSemester ?? product.subject?.semester ?? undefined,

    topics: product.topics,

    difficulty: product.difficulty ? difficultyMap[product.difficulty] : undefined,
  };

  const commonData = {
    id: product.id,
    slug: product.slug,
    title: product.title,
    description: product.description,
    price: product.price,
    currency: 'COP' as const,
    categoryId: product.categoryId,

    status: statusMap[product.status],

    images: product.images.map((image) => ({
      src: image.url,
      alt: image.alt || product.title,
    })),

    createdAt: product.createdAt.toISOString(),

    academic,

    attributes: mapAttributes(product.attributes),
  };

  if (product.type === 'PHYSICAL') {
    return {
      ...commonData,

      type: 'physical',

      condition: product.condition ? conditionMap[product.condition] : 'good',

      stock: product.stock ?? 0,

      campusId: product.campusId ?? siteConfig.campus.id,

      location: product.location ?? `Sede ${siteConfig.campus.name}`,

      deliveryMethod: 'campus-pickup',

      defects: product.defects ?? undefined,
    };
  }

  return {
    ...commonData,

    type: 'digital',

    resourceType: product.resourceType ? resourceTypeMap[product.resourceType] : 'other',

    fileFormat: product.fileFormat ?? 'PDF',

    deliveryMethod: 'download',

    language: product.language ?? 'Español',

    pageCount: product.pageCount ?? undefined,

    exerciseCount: product.exerciseCount ?? undefined,

    fileSizeBytes: product.files[0]?.sizeBytes,
  };
}
