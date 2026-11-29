import { connection } from 'next/server';
import { prisma } from '@/lib/prisma';

import { getCurrentUser } from '@/features/auth/services/session.service';
import { isSameOrigin } from '@/features/auth/services/request.service';

import { createProductSchema } from '@/features/marketplace/schemas/product.schema';

import { createProduct, ProductError } from '@/features/marketplace/services/product.service';

import { getProducts } from '@/features/marketplace/services/catalog.service';

export async function GET() {
  // Request-time data must not run during prerendering.
  await connection();
  try {
    const products = await getProducts();

    return Response.json(
      {
        data: products,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch (error) {
    console.error('Products error:', error);

    return Response.json(
      {
        message: 'No se pudo consultar el catálogo.',
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ message: 'Origen no autorizado.' }, { status: 403 });
  }

  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json({ message: 'Debes iniciar sesión.' }, { status: 401 });
    }

    const body = await request.json().catch(() => null);

    const result = createProductSchema.safeParse(body);

    if (!result.success) {
      return Response.json(
        {
          message: 'Los datos del producto no son válidos.',
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const product = await createProduct(user.id, result.data);

    return Response.json(
      {
        message:
          product.status === 'DRAFT'
            ? 'Borrador creado. Debes cargar el archivo digital.'
            : 'Producto publicado correctamente.',

        data: product,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ProductError) {
      return Response.json({ message: error.message }, { status: error.status });
    }

    console.error('Create product error:', error);

    return Response.json({ message: 'No se pudo crear la publicación.' }, { status: 500 });
  }
}
