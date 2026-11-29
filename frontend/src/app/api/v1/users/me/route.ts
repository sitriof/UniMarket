import { connection } from 'next/server';
import { getCurrentUser } from '@/features/auth/services/session.service';

export async function GET() {
  // Request-time data must not run during prerendering.
  await connection();
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { message: 'No has iniciado sesión.' },
        {
          status: 401,
          headers: {
            'Cache-Control': 'no-store',
          },
        },
      );
    }

    return Response.json(
      { data: user },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch (error) {
    console.error('Profile error:', error);

    return Response.json({ message: 'No se pudo consultar el perfil.' }, { status: 500 });
  }
}
