'use client';

import { hardNavigate } from '@/lib/hard-navigation.client';

interface UploadResponse {
  message?: string;
  data?: unknown;
}

interface UploadOptions {
  endpoint: string;
  file: File;
  onProgress: (percentage: number) => void;
}

export function uploadFile({ endpoint, file, onProgress }: UploadOptions): Promise<UploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    const formData = new FormData();

    formData.append('file', file);

    xhr.open('POST', endpoint);

    xhr.responseType = 'json';

    // Hasta 15 minutos para conexiones lentas.
    xhr.timeout = 15 * 60 * 1000;

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;

      const percentage = Math.round((event.loaded / event.total) * 100);

      onProgress(percentage);
    };

    xhr.onload = () => {
      const result = xhr.response as UploadResponse | null;

      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
        resolve(result ?? {});
        return;
      }

      if (xhr.status === 401) {
        hardNavigate('/iniciar-sesion');

        reject(new Error('Debes iniciar sesión.'));

        return;
      }

      reject(new Error(result?.message || 'No se pudo cargar el archivo.'));
    };

    xhr.onerror = () => {
      reject(new Error('Se perdió la conexión con UniMarket.'));
    };

    xhr.ontimeout = () => {
      reject(new Error('La carga superó el tiempo máximo permitido.'));
    };

    xhr.onabort = () => {
      reject(new Error('La carga fue cancelada.'));
    };

    xhr.send(formData);
  });
}
