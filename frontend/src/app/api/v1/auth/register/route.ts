import { registerSchema } from '@/features/auth/schemas/auth.schema';

import { AuthError, registerUser } from '@/features/auth/services/auth.service';

import { createSession } from '@/features/auth/services/session.service';
import { isSameOrigin } from '@/features/auth/services/request.service';

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ message: 'Origen no autorizado.' }, { status: 403 });
  }

  try {
    const body = await request.json().catch(() => null);

    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return Response.json(
        {
          message: 'Datos de registro inválidos.',
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const user = await registerUser(result.data);

    await createSession(user.id);

    return Response.json(
      {
        message: 'Usuario registrado correctamente.',
        data: user,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return Response.json({ message: error.message }, { status: error.status });
    }

    console.error('Registration error:', error);

    return Response.json({ message: 'No se pudo registrar el usuario.' }, { status: 500 });
  }
}
