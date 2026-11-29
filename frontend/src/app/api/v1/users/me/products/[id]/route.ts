import { connection } from 'next/server';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { isSameOrigin } from '@/features/auth/services/request.service';

import { createProductSchema } from '@/features/marketplace/schemas/product.schema';
import { ProductError } from '@/features/marketplace/services/product.service';

import {
  getOwnedProduct,
  updateOwnedProduct,
  pauseOwnedProduct,
  activateOwnedProduct,
} from '@/features/marketplace/services/product-management.service';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

function handleError(error: unknown) {
  if (error instanceof ProductError) {
    return json({ message: error.message }, error.status);
  }

  console.error('Product management error:', error);

  return json(
    {
      message: 'No se pudo completar la operación.',
    },
    500,
  );
}

export async function GET(request: Request, context: RouteContext) {
  // Request-time data must not run during prerendering.
  await connection();
  try {
    const user = await getCurrentUser();

    if (!user) {
      return json({ message: 'Debes iniciar sesión.' }, 401);
    }

    const { id } = await context.params;

    const product = await getOwnedProduct(user.id, id);

    return json({
      data: product,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return json({ message: 'Origen no autorizado.' }, 403);
  }

  try {
    const user = await getCurrentUser();

    if (!user) {
      return json({ message: 'Debes iniciar sesión.' }, 401);
    }

    const body = await request.json().catch(() => null);

    const result = createProductSchema.safeParse(body);

    if (!result.success) {
      return json(
        {
          message: 'Los datos no son válidos.',
          errors: result.error.flatten().fieldErrors,
        },
        400,
      );
    }

    const { id } = await context.params;

    const product = await updateOwnedProduct(user.id, id, result.data);

    return json({
      message: 'Publicación actualizada correctamente.',
      data: product,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return json({ message: 'Origen no autorizado.' }, 403);
  }

  try {
    const user = await getCurrentUser();

    if (!user) {
      return json({ message: 'Debes iniciar sesión.' }, 401);
    }

    const { id } = await context.params;

    const product = await pauseOwnedProduct(user.id, id);

    return json({
      message: 'Publicación pausada correctamente.',
      data: product,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return json({ message: 'Origen no autorizado.' }, 403);
  }

  try {
    const user = await getCurrentUser();

    if (!user) {
      return json({ message: 'Debes iniciar sesión.' }, 401);
    }

    const { id } = await context.params;

    const product = await activateOwnedProduct(user.id, id);

    return json({
      message: 'Publicación reactivada correctamente.',
      data: product,
    });
  } catch (error) {
    return handleError(error);
  }
}
