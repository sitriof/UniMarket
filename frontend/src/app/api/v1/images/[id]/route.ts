import { connection } from 'next/server';
import { z } from 'zod';

import { prisma } from '@/lib/prisma';
import { readStorageFile } from '@/lib/storage';

import { getCurrentUser } from '@/features/auth/services/session.service';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

function notFoundResponse() {
  return new Response(null, {
    status: 404,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

export async function GET(_request: Request, context: RouteContext) {
  // Request-time data must not run during prerendering.
  await connection();
  try {
    const { id } = await context.params;

    if (!z.string().uuid().safeParse(id).success) {
      return notFoundResponse();
    }

    const image = await prisma.productImage.findUnique({
      where: {
        id,
      },

      select: {
        id: true,

        product: {
          select: {
            id: true,
            sellerId: true,
            status: true,
            moderatedAt: true,
            deletedAt: true,
            type: true,
            stock: true,

            category: {
              select: {
                isActive: true,
              },
            },

            seller: {
              select: {
                status: true,
              },
            },

            _count: {
              select: {
                files: true,
              },
            },
          },
        },
      },
    });

    if (!image) {
      return notFoundResponse();
    }

    const product = image.product;

    const isPublic =
      product.status === 'AVAILABLE' && !product.deletedAt && !product.moderatedAt &&
      product.category.isActive &&
      product.seller.status === 'ACTIVE' &&
      (product.type === 'PHYSICAL' ? (product.stock ?? 0) > 0 : product._count.files > 0);

    if (!isPublic) {
      const user = await getCurrentUser();

      if (!user) return notFoundResponse();
      if (user.id !== product.sellerId) {
        // Purchased items remain identifiable after they leave the public catalogue.
        // Never grant access to moderated images or to unrelated users.
        if (product.moderatedAt || !await prisma.orderItem.findFirst({
          where: { productId: product.id, sellerId: product.sellerId, deliveryStatus: { not: 'CANCELLED' },
            order: { buyerId: user.id, status: { in: ['CONFIRMED', 'COMPLETED'] }, payments: { some: { provider: 'WOMPI_SANDBOX', status: 'APPROVED' } } } },
          select: { id: true },
        })) return notFoundResponse();
      }
    }

    const content = await readStorageFile('images', `${image.id}.webp`);

    return new Response(new Uint8Array(content), {
      headers: {
        'Content-Type': 'image/webp',
        'Content-Length': String(content.length),
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
      return notFoundResponse();
    }

    console.error('Image error:', error);

    return new Response(null, {
      status: 500,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  }
}
