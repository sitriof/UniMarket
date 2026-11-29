import 'server-only';

import { expireOrders } from '@/features/orders/reservations';
import { prisma } from '@/lib/prisma';

import { ProductError } from './product.service';

import type { CreateProductInput } from '../schemas/product.schema';

export async function getOwnedProduct(sellerId: string, productId: string) {
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      sellerId,
      deletedAt: null,
    },
  });

  if (!product) {
    throw new ProductError('La publicación no existe.', 404);
  }

  return product;
}

export async function updateOwnedProduct(
  sellerId: string,
  productId: string,
  input: CreateProductInput,
) {
  await expireOrders();
  const product = await getOwnedProduct(sellerId, productId);

  if (product.status === 'RESERVED' || product.status === 'SOLD') {
    throw new ProductError('No puedes editar una publicación reservada o vendida.', 409);
  }

  const expectedType = input.type === 'physical' ? 'PHYSICAL' : 'DIGITAL';

  if (product.type !== expectedType) {
    throw new ProductError('No puedes cambiar el tipo de una publicación existente.', 400);
  }

  if (
    product.type === 'DIGITAL' &&
    input.type === 'digital' &&
    product.fileFormat !== input.fileFormat
  ) {
    throw new ProductError('No puedes cambiar el formato del recurso desde esta edición.', 400);
  }

  const category = await prisma.category.findFirst({
    where: {
      id: input.categoryId,
      isActive: true,
    },
  });

  if (!category) {
    throw new ProductError('La categoría seleccionada no está disponible.', 400);
  }

  const invalidAttributes = Object.keys(input.attributes).some(
    (attribute) => !category.attributeKeys.includes(attribute),
  );

  if (invalidAttributes) {
    throw new ProductError('La publicación contiene atributos no permitidos.', 400);
  }

  const commonData = {
    title: input.title,
    description: input.description,
    price: input.price,
    categoryId: input.categoryId,
    attributes: input.attributes,
    academicFacultyName: input.academicFacultyName || null,
    academicProgramName: input.academicProgramName || null,
    academicSubjectName: input.academicSubjectName || null,
    topics: input.topics,
    recommendedSemester: input.recommendedSemester ?? null,
  };

  const conditionMap = {
    new: 'NEW',
    'like-new': 'LIKE_NEW',
    good: 'GOOD',
    fair: 'FAIR',
  } as const;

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
  } as const;

  const difficultyMap = {
    beginner: 'BEGINNER',
    intermediate: 'INTERMEDIATE',
    advanced: 'ADVANCED',
  } as const;

  const data =
    input.type === 'physical'
      ? {
          ...commonData,
          condition: conditionMap[input.condition],
          stock: input.stock,
          defects: input.defects ?? null,
        }
      : {
          ...commonData,
          resourceType: resourceTypeMap[input.resourceType],

          difficulty: input.difficulty ? difficultyMap[input.difficulty] : null,

          language: input.language,
          pageCount: input.pageCount ?? null,
          exerciseCount: input.exerciseCount ?? null,
        };

  const result = await prisma.product.updateMany({
    where: {
      id: productId,
      sellerId,
      deletedAt: null,
      updatedAt: product.updatedAt,
      ...(product.type === 'PHYSICAL' ? { orderItems: { none: { order: { status: 'PENDING_PAYMENT' } } } } : {}),
      status: {
        in: ['DRAFT', 'AVAILABLE', 'UNAVAILABLE'],
      },
    },
    data,
  });

  if (result.count !== 1) {
    throw new ProductError(
      'La publicación cambió. Actualiza la página e inténtalo nuevamente.',
      409,
    );
  }

  return getOwnedProduct(sellerId, productId);
}

export async function pauseOwnedProduct(sellerId: string, productId: string) {
  await expireOrders();
  const product = await getOwnedProduct(sellerId, productId);

  if (product.status !== 'AVAILABLE') {
    throw new ProductError('Solo puedes pausar publicaciones disponibles.', 409);
  }

  const result = await prisma.product.updateMany({
    where: {
      id: productId,
      sellerId,
      deletedAt: null,
      status: 'AVAILABLE',
      updatedAt: product.updatedAt,
      ...(product.type === 'PHYSICAL' ? { orderItems: { none: { order: { status: 'PENDING_PAYMENT' } } } } : {}),
    },
    data: {
      status: 'UNAVAILABLE',
    },
  });

  if (result.count !== 1) {
    throw new ProductError('La publicación cambió. Actualiza la página.', 409);
  }

  return {
    id: productId,
    status: 'UNAVAILABLE',
  };
}

export async function activateOwnedProduct(sellerId: string, productId: string) {
  await expireOrders();
  const product = await getOwnedProduct(sellerId, productId);

  if (product.status !== 'UNAVAILABLE') {
    throw new ProductError('La publicación no se encuentra pausada.', 409);
  }

  const result = await prisma.product.updateMany({
    where: {
      id: productId,
      sellerId,
      deletedAt: null,
      status: 'UNAVAILABLE',
      updatedAt: product.updatedAt,
      ...(product.type === 'PHYSICAL' ? { orderItems: { none: { order: { status: 'PENDING_PAYMENT' } } } } : {}),

      category: {
        isActive: true,
      },

      seller: {
        status: 'ACTIVE',
      },

      OR: [
        {
          type: 'PHYSICAL',
          stock: { gt: 0 },
        },
        {
          type: 'DIGITAL',
          files: { some: {} },
        },
      ],
    },

    data: {
      status: 'AVAILABLE',
    },
  });

  if (result.count !== 1) {
    throw new ProductError(
      'Verifica el inventario, la categoría y los archivos de la publicación.',
      409,
    );
  }

  return {
    id: productId,
    status: 'AVAILABLE',
  };
}
