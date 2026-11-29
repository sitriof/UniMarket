import { connection } from 'next/server';
import { z } from 'zod';

import { getCurrentUser } from '@/features/auth/services/session.service';
import { isSameOrigin } from '@/features/auth/services/request.service';

import {
  getProductMedia,
  uploadProductImage,
  removeProductImage,
  setMainProductImage,
  MAX_IMAGE_SIZE,
} from '@/features/marketplace/services/product-media.service';

import {
  getUploadedFile,
  mediaJson,
  handleMediaError,
} from '@/features/marketplace/services/media-request.service';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const imageSchema = z.object({
  imageId: z.string().uuid(),
});

// CONSULTAR FOTOGRAFÍAS

export async function GET(_request: Request, context: RouteContext) {
  // Request-time data must not run during prerendering.
  await connection();
  try {
    const user = await getCurrentUser();

    if (!user) {
      return mediaJson({ message: 'Debes iniciar sesión.' }, 401);
    }

    const { id } = await context.params;

    const product = await getProductMedia(user.id, id);

    return mediaJson({
      data: product.images,
    });
  } catch (error) {
    return handleMediaError(error);
  }
}

// CARGAR FOTOGRAFÍA

export async function POST(request: Request, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return mediaJson({ message: 'Origen no autorizado.' }, 403);
  }

  try {
    const user = await getCurrentUser();

    if (!user) {
      return mediaJson({ message: 'Debes iniciar sesión.' }, 401);
    }

    const { id } = await context.params;

    await getProductMedia(user.id, id);

    const file = await getUploadedFile(request, MAX_IMAGE_SIZE);

    const image = await uploadProductImage(user.id, id, file);

    return mediaJson(
      {
        message: 'Fotografía cargada correctamente.',
        data: image,
      },
      201,
    );
  } catch (error) {
    return handleMediaError(error);
  }
}

// ESTABLECER FOTOGRAFÍA PRINCIPAL

export async function PATCH(request: Request, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return mediaJson({ message: 'Origen no autorizado.' }, 403);
  }

  try {
    const user = await getCurrentUser();

    if (!user) {
      return mediaJson({ message: 'Debes iniciar sesión.' }, 401);
    }

    const body = await request.json().catch(() => null);

    const result = imageSchema.safeParse(body);

    if (!result.success) {
      return mediaJson({ message: 'Identificador inválido.' }, 400);
    }

    const { id } = await context.params;

    await setMainProductImage(user.id, id, result.data.imageId);

    return mediaJson({
      message: 'Fotografía principal actualizada.',
    });
  } catch (error) {
    return handleMediaError(error);
  }
}

// ELIMINAR FOTOGRAFÍA

export async function DELETE(request: Request, context: RouteContext) {
  if (!isSameOrigin(request)) {
    return mediaJson({ message: 'Origen no autorizado.' }, 403);
  }

  try {
    const user = await getCurrentUser();

    if (!user) {
      return mediaJson({ message: 'Debes iniciar sesión.' }, 401);
    }

    const body = await request.json().catch(() => null);

    const result = imageSchema.safeParse(body);

    if (!result.success) {
      return mediaJson({ message: 'Identificador inválido.' }, 400);
    }

    const { id } = await context.params;

    await removeProductImage(user.id, id, result.data.imageId);

    return mediaJson({
      message: 'Fotografía eliminada correctamente.',
    });
  } catch (error) {
    return handleMediaError(error);
  }
}
