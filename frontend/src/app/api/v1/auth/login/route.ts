import { loginSchema } from '@/features/auth/schemas/auth.schema';

import { AuthError, loginUser } from '@/features/auth/services/auth.service';

import { createSession } from '@/features/auth/services/session.service';
import { isSameOrigin } from '@/features/auth/services/request.service';

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ message: 'Origen no autorizado.' }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => null);

    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ message: 'Credenciales inválidas.' }, { status: 400 });
    }

    const user = await loginUser(result.data);

    await createSession(user.id);

    return Response.json({
      message: 'Sesión iniciada correctamente.',
      data: user,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json({ message: error.message }, { status: error.status });
    }

    console.error('Login error:', error);

    return Response.json({ message: 'No se pudo iniciar sesión.' }, { status: 500 });
  }
}
