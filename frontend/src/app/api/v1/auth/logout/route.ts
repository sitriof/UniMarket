import { destroySession } from '@/features/auth/services/session.service';
import { isSameOrigin } from '@/features/auth/services/request.service';

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ message: 'Origen no autorizado.' }, { status: 403 });
  }

  try {
    await destroySession();

    return Response.json({
      message: 'Sesión cerrada correctamente.',
    });
  } catch (error) {
    console.error('Logout error:', error);

    return Response.json({ message: 'No se pudo cerrar la sesión.' }, { status: 500 });
  }
}
