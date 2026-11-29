import 'server-only';

import { randomUUID } from 'node:crypto';

import { prisma } from '@/lib/prisma';
import { siteConfig } from '@/config/site';

import type {
  ProductCondition,
  AcademicResourceType,
  DifficultyLevel,
} from '@/generated/prisma/enums';

import type { CreateProductInput } from '../schemas/product.schema';

const conditionMap = {
  new: 'NEW',
  'like-new': 'LIKE_NEW',
  good: 'GOOD',
  fair: 'FAIR',
} as const satisfies Record<string, ProductCondition>;

const resourceTypeMap = {
  'class-notes': 'CLASS_NOTES',
  'study-guide': 'STUDY_GUIDE',
  'solved-exercises': 'SOLVED_EXERCISES',
  'practice-workshop': 'PRACTICE_WORKSHOP',
  'mock-exam': 'MOCK_EXAM',
  'programming-material': 'PROGRAMMING_MATERIAL',
  'concept-map': 'CONCEPT_MAP',
  summary: 'SUMMARY',
  presentation: 'PRESENTATION',
  other: 'OTHER',
} as const satisfies Record<string, AcademicResourceType>;

const difficultyMap = {
  beginner: 'BEGINNER',
  intermediate: 'INTERMEDIATE',
  advanced: 'ADVANCED',
} as const satisfies Record<string, DifficultyLevel>;

export class ProductError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ProductError';
  }
}

function createSlug(title: string): string {
  const base = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
    .replace(/-+$/g, '');

  return `${base || 'producto'}-${randomUUID()}`;
}

export async function createProduct(sellerId: string, input: CreateProductInput) {
  const category = await prisma.category.findFirst({
    where: {
      id: input.categoryId,
      isActive: true,
    },
  });

  if (!category) {
    throw new ProductError('La categoría seleccionada no está disponible.', 400);
  }

  const allowedAttributes = new Set(category.attributeKeys);

  const invalidAttributes = Object.keys(input.attributes).filter(
    (attribute) => !allowedAttributes.has(attribute),
  );

  if (invalidAttributes.length > 0) {
    throw new ProductError('La publicación contiene atributos no permitidos.', 400);
  }

  if (input.academicProgramId) {
    const program = await prisma.academicProgram.findFirst({
      where: {
        id: input.academicProgramId,
        isActive: true,
      },
    });

    if (!program) {
      throw new ProductError('El programa académico no está disponible.', 400);
    }
  }

  if (input.subjectId) {
    const subject = await prisma.subject.findFirst({
      where: {
        id: input.subjectId,
        isActive: true,
        academicProgram: {
          isActive: true,
        },
      },
    });

    if (
      !subject ||
      (input.academicProgramId && subject.academicProgramId !== input.academicProgramId)
    ) {
      throw new ProductError('La asignatura seleccionada no es válida.', 400);
    }
  }

  const commonData = {
    sellerId,
    categoryId: input.categoryId,
    title: input.title,
    slug: createSlug(input.title),
    description: input.description,
    price: input.price,
    currency: 'COP',

    academicProgramId: input.academicProgramId,
    subjectId: input.subjectId,
    recommendedSemester: input.recommendedSemester,
    academicFacultyName: input.academicFacultyName || null,
    academicProgramName: input.academicProgramName || null,
    academicSubjectName: input.academicSubjectName || null,
    topics: input.topics,
    attributes: input.attributes,
  };

  const productData =
    input.type === 'physical'
      ? {
          ...commonData,

          type: 'PHYSICAL' as const,
          status: 'AVAILABLE' as const,

          condition: conditionMap[input.condition],
          stock: input.stock,

          campusId: siteConfig.campus.id,
          location: `Sede ${siteConfig.campus.name}`,

          defects: input.defects,
        }
      : {
          ...commonData,

          type: 'DIGITAL' as const,
          status: 'DRAFT' as const,

          resourceType: resourceTypeMap[input.resourceType],

          fileFormat: input.fileFormat,

          difficulty: input.difficulty ? difficultyMap[input.difficulty] : undefined,

          language: input.language,
          pageCount: input.pageCount,
          exerciseCount: input.exerciseCount,
        };

  return prisma.product.create({
    data: productData,

    select: {
      id: true,
      slug: true,
      title: true,
      price: true,
      currency: true,
      type: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function getSellerProducts(sellerId: string) {
  return prisma.product.findMany({
    where: {
      sellerId,
      deletedAt: null,
    },

    select: {
      id: true,
      slug: true,
      title: true,
      price: true,
      currency: true,
      type: true,
      status: true,
      stock: true,
      createdAt: true,

      category: {
        select: {
          name: true,
          slug: true,
        },
      },

      images: {
        select: {
          url: true,
          alt: true,
        },
        orderBy: {
          position: 'asc',
        },
        take: 1,
      },
    },

    orderBy: {
      createdAt: 'desc',
    },
  });
}
