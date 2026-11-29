import { connection } from 'next/server';
import { getCurrentUser } from '@/features/auth/services/session.service';

import { getSellerProducts } from '@/features/marketplace/services/product.service';

export async function GET() {
  // Request-time data must not run during prerendering.
  await connection();
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { message: 'Debes iniciar sesión.' },
        {
          status: 401,
          headers: {
            'Cache-Control': 'no-store',
          },
        },
      );
    }

    const products = await getSellerProducts(user.id);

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
    console.error('Seller products error:', error);

    return Response.json(
      { message: 'No se pudieron consultar tus publicaciones.' },
      { status: 500 },
    );
  }
}
