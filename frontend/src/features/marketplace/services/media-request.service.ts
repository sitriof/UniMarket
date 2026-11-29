import 'server-only';

import { ProductError } from './product.service';

export async function getUploadedFile(request: Request, maxSize: number): Promise<File> {
  const contentType = request.headers.get('content-type') ?? '';

  if (!contentType.startsWith('multipart/form-data')) {
    throw new ProductError('Formato de solicitud inválido.', 400);
  }

  const contentLengthHeader = request.headers.get('content-length');

  const maxRequestSize = maxSize + 1024 * 1024;

  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);

    if (!Number.isSafeInteger(contentLength) || contentLength < 0) {
      throw new ProductError('Tamaño de solicitud inválido.', 400);
    }

    if (contentLength > maxRequestSize) {
      throw new ProductError('El archivo supera el tamaño permitido.', 413);
    }
  }

  if (!request.body) {
    throw new ProductError('La solicitud no contiene archivos.', 400);
  }

  // Limitar también las solicitudes sin Content-Length.
  const reader = request.body.getReader();

  let receivedBytes = 0;
  let exceeded = false;

  const limitedStream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { done, value } = await reader.read();

        if (done) {
          controller.close();
          return;
        }

        receivedBytes += value.byteLength;

        if (receivedBytes > maxRequestSize) {
          exceeded = true;

          controller.error(new Error('Request size exceeded'));

          await reader.cancel().catch(() => {});
          return;
        }

        controller.enqueue(value);
      } catch (error) {
        controller.error(error);
      }
    },

    cancel(reason) {
      return reader.cancel(reason);
    },
  });

  const formData = await new Response(limitedStream, {
    headers: {
      'Content-Type': contentType,
    },
  })
    .formData()
    .catch(() => null);

  if (exceeded) {
    throw new ProductError('El archivo supera el tamaño permitido.', 413);
  }

  const files = formData?.getAll('file');

  if (!files || files.length !== 1 || !(files[0] instanceof File)) {
    throw new ProductError('Debes seleccionar exactamente un archivo.', 400);
  }

  const file = files[0];

  if (file.size === 0) {
    throw new ProductError('El archivo está vacío.', 400);
  }

  if (file.size > maxSize) {
    throw new ProductError('El archivo supera el tamaño permitido.', 413);
  }

  return file;
}

export function mediaJson(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

export function handleMediaError(error: unknown) {
  if (error instanceof ProductError) {
    return mediaJson({ message: error.message }, error.status);
  }

  console.error('Product media error:', error);

  return mediaJson(
    {
      message: 'No se pudo completar la operación.',
    },
    500,
  );
}
