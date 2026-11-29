import { connection } from 'next/server';
import { getProductBySlug } from '@/features/marketplace/services/catalog.service';

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

export async function GET(_request: Request, context: RouteContext) {
  // Request-time data must not run during prerendering.
  await connection();
  try {
    const { slug } = await context.params;

    const product = await getProductBySlug(slug);

    if (!product) {
      return Response.json(
        {
          message: 'El producto no está disponible.',
        },
        {
          status: 404,

          headers: {
            'Cache-Control': 'no-store',
          },
        },
      );
    }

    return Response.json(
      {
        data: product,
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch (error) {
    console.error('Product detail error:', error);

    return Response.json(
      {
        message: 'No se pudo consultar el producto.',
      },
      {
        status: 500,
      },
    );
  }
}
