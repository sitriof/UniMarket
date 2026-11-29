import 'server-only';

import { randomUUID } from 'node:crypto';

import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';

import { prisma } from '@/lib/prisma';
import { mediaConfig } from '@/config/media';

import { saveStorageFile, deleteStorageFile } from '@/lib/storage';

import { ProductError } from './product.service';
import { getOwnedProduct } from './product-management.service';

export const MAX_IMAGE_SIZE = mediaConfig.images.maxSizeBytes;

export const MAX_DIGITAL_SIZE = mediaConfig.digital.maxSizeBytes;

const editableStatuses = ['DRAFT', 'AVAILABLE', 'UNAVAILABLE'];

const digitalFormats = {
  PDF: 'pdf',
  ZIP: 'zip',
  DOCX: 'docx',
  XLSX: 'xlsx',
  PPTX: 'pptx',
} as const;

function validateEditableStatus(status: string) {
  if (!editableStatuses.includes(status)) {
    throw new ProductError('No puedes modificar los archivos de esta publicación.', 409);
  }
}

async function detectFileType(content: Buffer) {
  try {
    return await fileTypeFromBuffer(content);
  } catch {
    throw new ProductError('El archivo está dañado o su formato no es válido.', 400);
  }
}

// ==========================================
// CONSULTAR ARCHIVOS DE UNA PUBLICACIÓN
// ==========================================

export async function getProductMedia(sellerId: string, productId: string) {
  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      sellerId,
      deletedAt: null,
    },

    select: {
      id: true,
      title: true,
      slug: true,
      type: true,
      status: true,
      fileFormat: true,

      images: {
        select: {
          id: true,
          url: true,
          alt: true,
          position: true,
        },
        orderBy: {
          position: 'asc',
        },
      },

      files: {
        select: {
          id: true,
          originalName: true,
          sizeBytes: true,
          mimeType: true,
          createdAt: true,
        },
      },
    },
  });

  if (!product) {
    throw new ProductError('La publicación no existe.', 404);
  }

  return product;
}

// ==========================================
// CARGAR FOTOGRAFÍA
// ==========================================

export async function uploadProductImage(sellerId: string, productId: string, file: File) {
  const product = await getOwnedProduct(sellerId, productId);

  validateEditableStatus(product.status);

  if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
    throw new ProductError(`La imagen debe pesar máximo ${mediaConfig.images.maxSizeMB} MB.`, 400);
  }

  const currentCount = await prisma.productImage.count({
    where: {
      productId,
    },
  });

  if (currentCount >= mediaConfig.images.maxFiles) {
    throw new ProductError('La publicación ya alcanzó el límite de fotografías.', 409);
  }

  const original = Buffer.from(await file.arrayBuffer());

  const detected = await detectFileType(original);

  if (
    !detected ||
    !mediaConfig.images.allowedExtensions.some((extension) => extension === detected.ext)
  ) {
    throw new ProductError('Solo se permiten imágenes JPG, JPEG, PNG y WebP.', 400);
  }

  let optimized: Buffer;

  try {
    optimized = await sharp(original, {
      limitInputPixels: mediaConfig.images.maxInputPixels,
    })
      .rotate()
      .resize({
        width: mediaConfig.images.output.width,
        height: mediaConfig.images.output.height,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({
        quality: mediaConfig.images.output.quality,
      })
      .toBuffer();
  } catch {
    throw new ProductError(
      'No se pudo procesar la imagen. Verifica su formato y dimensiones.',
      400,
    );
  }

  const imageId = randomUUID();
  const storageKey = `${imageId}.webp`;

  await saveStorageFile('images', storageKey, optimized);

  try {
    return await prisma.$transaction(async (tx) => {
      const locked = await tx.product.updateMany({
        where: {
          id: productId,
          sellerId,
          deletedAt: null,
          updatedAt: product.updatedAt,
          status: {
            in: ['DRAFT', 'AVAILABLE', 'UNAVAILABLE'],
          },
        },
        data: {
          updatedAt: new Date(),
        },
      });

      if (locked.count !== 1) {
        throw new ProductError('La publicación cambió. Inténtalo nuevamente.', 409);
      }

      const count = await tx.productImage.count({
        where: {
          productId,
        },
      });

      if (count >= mediaConfig.images.maxFiles) {
        throw new ProductError(
          `Solo puedes cargar hasta ${mediaConfig.images.maxFiles} fotografías.`,
          409,
        );
      }

      const lastImage = await tx.productImage.findFirst({
        where: {
          productId,
        },
        orderBy: {
          position: 'desc',
        },
        select: {
          position: true,
        },
      });

      return tx.productImage.create({
        data: {
          id: imageId,
          productId,
          url: `/api/v1/images/${imageId}`,
          alt: product.title,
          position: (lastImage?.position ?? -1) + 1,
        },
      });
    });
  } catch (error) {
    await deleteStorageFile('images', storageKey).catch(console.error);

    throw error;
  }
}

// ==========================================
// ELIMINAR FOTOGRAFÍA
// ==========================================

export async function removeProductImage(sellerId: string, productId: string, imageId: string) {
  const product = await getOwnedProduct(sellerId, productId);

  validateEditableStatus(product.status);

  await prisma.$transaction(async (tx) => {
    const locked = await tx.product.updateMany({
      where: {
        id: productId,
        sellerId,
        deletedAt: null,
        updatedAt: product.updatedAt,
        status: {
          in: ['DRAFT', 'AVAILABLE', 'UNAVAILABLE'],
        },
      },

      data: {
        updatedAt: new Date(),
      },
    });

    if (locked.count !== 1) {
      throw new ProductError('La publicación cambió. Inténtalo nuevamente.', 409);
    }

    const result = await tx.productImage.deleteMany({
      where: {
        id: imageId,
        productId,
      },
    });

    if (result.count !== 1) {
      throw new ProductError('La fotografía no existe.', 404);
    }
  });

  await deleteStorageFile('images', `${imageId}.webp`).catch(console.error);
}

// ==========================================
// ESTABLECER FOTOGRAFÍA PRINCIPAL
// ==========================================

export async function setMainProductImage(sellerId: string, productId: string, imageId: string) {
  const product = await getOwnedProduct(sellerId, productId);

  validateEditableStatus(product.status);

  await prisma.$transaction(async (tx) => {
    const locked = await tx.product.updateMany({
      where: {
        id: productId,
        sellerId,
        deletedAt: null,
        updatedAt: product.updatedAt,
        status: {
          in: ['DRAFT', 'AVAILABLE', 'UNAVAILABLE'],
        },
      },
      data: {
        updatedAt: new Date(),
      },
    });

    if (locked.count !== 1) {
      throw new ProductError('La publicación cambió.', 409);
    }

    const images = await tx.productImage.findMany({
      where: {
        productId,
      },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });

    const selected = images.find((image) => image.id === imageId);

    if (!selected) {
      throw new ProductError('La fotografía no existe.', 404);
    }

    const ordered = [selected, ...images.filter((image) => image.id !== imageId)];

    for (const [position, image] of ordered.entries()) {
      await tx.productImage.update({
        where: {
          id: image.id,
        },
        data: {
          position,
        },
      });
    }
  });
}

// ==========================================
// CARGAR RECURSO DIGITAL
// ==========================================

export async function uploadDigitalFile(sellerId: string, productId: string, file: File) {
  const product = await getOwnedProduct(sellerId, productId);

  if (product.type !== 'DIGITAL' || !product.fileFormat) {
    throw new ProductError('Esta publicación no admite archivos digitales.', 400);
  }

  if (product.status !== 'DRAFT') {
    throw new ProductError('Solo puedes cargar archivos en recursos digitales en borrador.', 409);
  }

  if (file.size === 0 || file.size > MAX_DIGITAL_SIZE) {
    throw new ProductError(
      `El archivo debe pesar máximo ${mediaConfig.digital.maxSizeMB} MB.`,
      400,
    );
  }

  const content = Buffer.from(await file.arrayBuffer());

  const detected = await detectFileType(content);

  const expectedExtension = digitalFormats[product.fileFormat];

  if (!detected || detected.ext !== expectedExtension) {
    throw new ProductError(`El archivo debe corresponder al formato ${product.fileFormat}.`, 400);
  }

  const storageKey = `${randomUUID()}.${expectedExtension}`;

  const originalName =
    file.name
      .replace(/[/\\]/g, '_')
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .slice(0, 200) || `recurso.${expectedExtension}`;

  await saveStorageFile('digital', storageKey, content);

  try {
    return await prisma.$transaction(async (tx) => {
      const updated = await tx.product.updateMany({
        where: {
          id: productId,
          sellerId,
          deletedAt: null,
          type: 'DIGITAL',
          status: 'DRAFT',
          updatedAt: product.updatedAt,

          category: {
            isActive: true,
          },

          seller: {
            status: 'ACTIVE',
          },

          files: {
            none: {},
          },
        },

        data: {
          status: 'AVAILABLE',
        },
      });

      if (updated.count !== 1) {
        throw new ProductError('La publicación no está lista para recibir archivos.', 409);
      }

      return tx.digitalFile.create({
        data: {
          productId,
          storageKey,
          originalName,
          mimeType: detected.mime,
          sizeBytes: content.length,
        },

        select: {
          id: true,
          originalName: true,
          sizeBytes: true,
          createdAt: true,
        },
      });
    });
  } catch (error) {
    await deleteStorageFile('digital', storageKey).catch(console.error);

    throw error;
  }
}
