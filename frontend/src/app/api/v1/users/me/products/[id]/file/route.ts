import { connection } from 'next/server';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { isSameOrigin } from '@/features/auth/services/request.service';

import {
  getProductMedia,
  uploadDigitalFile,
  MAX_DIGITAL_SIZE,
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
      data: product.files,
    });
  } catch (error) {
    return handleMediaError(error);
  }
}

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

    const product = await getProductMedia(user.id, id);

    if (product.type !== 'DIGITAL' || product.status !== 'DRAFT' || product.files.length > 0) {
      return mediaJson(
        {
          message: 'La publicación no admite nuevos archivos.',
        },
        409,
      );
    }

    const file = await getUploadedFile(request, MAX_DIGITAL_SIZE);

    const digitalFile = await uploadDigitalFile(user.id, id, file);

    return mediaJson(
      {
        message: 'Archivo cargado. Tu recurso digital ya está publicado.',

        data: digitalFile,
      },
      201,
    );
  } catch (error) {
    return handleMediaError(error);
  }
}
