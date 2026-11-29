'use client';

import { hardNavigate } from '@/lib/hard-navigation.client';

import { useRef, useState } from 'react';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

import {
  ImagePlus,
  FileUp,
  FileText,
  Upload,
  Trash2,
  Star,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  LockKeyhole,
} from 'lucide-react';

import { useConfirm, useToast } from '@/components/providers/FeedbackProvider';

import { Button } from '@/components/ui/Button';

import { mediaConfig } from '@/config/media';

import { uploadFile } from '../services/upload.client';

import type { ManagedProductMedia } from '../types/media';

interface ProductMediaManagerProps {
  product: ManagedProductMedia;
}

const sectionClassName = 'space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6';

const fileInputClassName =
  'block w-full rounded-lg border border-border bg-background p-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:font-semibold file:text-primary-foreground';

function formatFileSize(bytes: number) {
  const mb = bytes / (1024 * 1024);

  if (mb < 1) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${mb.toFixed(2)} MB`;
}

export function ProductMediaManager({ product }: ProductMediaManagerProps) {
  const router = useRouter();
  const confirm = useConfirm();
  const toast = useToast();

  const imageInputRef = useRef<HTMLInputElement>(null);

  const digitalInputRef = useRef<HTMLInputElement>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);

  const [digitalFile, setDigitalFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);

  const [progress, setProgress] = useState<number | null>(null);

  const [error, setError] = useState('');

  const canEdit = ['DRAFT', 'AVAILABLE', 'UNAVAILABLE'].includes(product.status);

  const canUploadImage = canEdit && product.images.length < mediaConfig.images.maxFiles;

  const canUploadDigital =
    product.type === 'DIGITAL' && product.status === 'DRAFT' && product.files.length === 0;

  const baseEndpoint = `/api/v1/users/me/products/${product.id}`;

  function clearMessages() {
    setError('');
    setProgress(null);
  }

  function selectImage(file: File | null) {
    clearMessages();

    setImageFile(null);

    if (!file) return;

    if (file.size === 0 || file.size > mediaConfig.images.maxSizeBytes) {
      setError(`La fotografía debe pesar máximo ${mediaConfig.images.maxSizeMB} MB.`);

      if (imageInputRef.current) {
        imageInputRef.current.value = '';
      }

      return;
    }

    const extension = file.name.split('.').pop()?.toLowerCase();

    if (
      !extension ||
      !mediaConfig.images.allowedExtensions.some((allowed) => allowed === extension)
    ) {
      setError('Selecciona una imagen JPG, PNG o WebP.');

      if (imageInputRef.current) {
        imageInputRef.current.value = '';
      }

      return;
    }

    setImageFile(file);
  }

  function selectDigital(file: File | null) {
    clearMessages();

    setDigitalFile(null);

    if (!file) return;

    if (file.size === 0 || file.size > mediaConfig.digital.maxSizeBytes) {
      setError(`El archivo debe pesar máximo ${mediaConfig.digital.maxSizeMB} MB.`);

      if (digitalInputRef.current) {
        digitalInputRef.current.value = '';
      }

      return;
    }

    const extension = file.name.split('.').pop()?.toUpperCase();

    if (extension !== product.fileFormat) {
      setError(`Debes seleccionar un archivo ${product.fileFormat}.`);

      if (digitalInputRef.current) {
        digitalInputRef.current.value = '';
      }

      return;
    }

    setDigitalFile(file);
  }

  async function handleUpload(type: 'image' | 'digital') {
    if (loading) return;

    const file = type === 'image' ? imageFile : digitalFile;

    if (!file) return;

    if ((type === 'image' && !canUploadImage) || (type === 'digital' && !canUploadDigital)) {
      return;
    }

    if (
      type === 'digital' &&
      !(await confirm({
        title: 'Publicar recurso digital',
        description: `Verifica que ${file.name} sea el documento correcto y que tengas autorización para venderlo. No podrás sustituirlo después de publicarlo.`,
        confirmLabel: 'Cargar y publicar',
      }))
    ) {
      return;
    }

    clearMessages();
    setLoading(true);
    setProgress(0);

    try {
      const response = await uploadFile({
        endpoint: type === 'image' ? `${baseEndpoint}/images` : `${baseEndpoint}/file`,

        file,

        onProgress: setProgress,
      });

      toast.success(response.message || 'Archivo cargado correctamente.');

      if (type === 'image') {
        setImageFile(null);

        if (imageInputRef.current) {
          imageInputRef.current.value = '';
        }
      } else {
        setDigitalFile(null);

        if (digitalInputRef.current) {
          digitalInputRef.current.value = '';
        }
      }

      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo cargar el archivo.');
    } finally {
      setLoading(false);
      setProgress(null);
    }
  }

  async function handleImageAction(imageId: string, action: 'delete' | 'main') {
    if (loading || !canEdit) return;

    if (action === 'delete' && !(await confirm({ title: 'Eliminar fotografía', description: 'Esta acción no se puede deshacer.', confirmLabel: 'Eliminar', danger: true }))) {
      return;
    }

    clearMessages();
    setLoading(true);

    try {
      const response = await fetch(`${baseEndpoint}/images`, {
        method: action === 'delete' ? 'DELETE' : 'PATCH',

        credentials: 'same-origin',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          imageId,
        }),
      });

      const result = await response.json();

      if (response.status === 401) {
        hardNavigate('/iniciar-sesion');
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || 'No se pudo completar la operación.');
      }

      toast.success(result.message || 'Fotografía actualizada.');

      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'No se pudo completar la operación.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm"><div className="flex items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent"><ImagePlus className="size-6"/></span><div><p className="text-sm text-muted">Fotografías cargadas</p><p className="text-2xl font-bold tabular-nums">{product.images.length}/{mediaConfig.images.maxFiles}</p></div></div><progress aria-label="Fotografías cargadas" value={product.images.length} max={mediaConfig.images.maxFiles} className="mt-3 h-2 w-full accent-primary"/><p className="mt-2 text-xs text-muted">Agrega fotos claras del producto. Son opcionales.</p></section>
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm"><div className="flex items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent"><FileText className="size-6"/></span><div><p className="text-sm text-muted">{product.type==='DIGITAL'?'Archivo digital':'Método de entrega'}</p><p className="text-lg font-bold">{product.type==='DIGITAL'?(product.files.length?'Cargado':'Pendiente'):'Presencial'}</p></div></div><p className="mt-3 text-xs leading-relaxed text-muted">{product.type==='DIGITAL'?(product.files.length?'El archivo se conserva de forma privada.':'El archivo es necesario para completar el recurso digital.'):'Coordina la entrega con el comprador después del pago.'}</p></section>
      </div>
      {/* Mensajes de estado */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg bg-error-background p-4 text-sm text-error-foreground"
        >
          <AlertCircle className="size-5 shrink-0" />

          {error}
        </div>
      )}

      {!canEdit && (
        <div className="flex items-start gap-3 rounded-lg bg-warning-background p-4 text-sm text-warning-foreground">
          <LockKeyhole className="size-5 shrink-0" />
          Los archivos de esta publicación no pueden modificarse en su estado actual.
        </div>
      )}

      {/* Fotografías */}

      <section className={sectionClassName}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Fotografías del producto</h2>

            <p className="mt-1 text-sm text-muted">
              Agrega imágenes que representen correctamente tu producto.
            </p>
          </div>

          <span className="rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
            {product.images.length}/{mediaConfig.images.maxFiles}
          </span>
        </div>

        {product.images.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {product.images.map((image, index) => (
              <article key={image.id} className="overflow-hidden rounded-xl border border-border">
                <div className="relative aspect-square bg-background">
                  <Image
                    src={image.url}
                    alt={image.alt || `Fotografía ${index + 1}`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-contain p-3"
                  />

                  {index === 0 && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                      <Star className="size-3" />
                      Principal
                    </span>
                  )}
                </div>

                {canEdit && (
                  <div className="flex flex-wrap gap-2 border-t border-border p-3">
                    {index !== 0 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={loading}
                        onClick={() => handleImageAction(image.id, 'main')}
                      >
                        <Star className="size-4" />
                        Principal
                      </Button>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      disabled={loading}
                      onClick={() => handleImageAction(image.id, 'delete')}
                    >
                      <Trash2 className="size-4" />
                      Eliminar
                    </Button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {product.images.length === 0 && (
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <ImagePlus className="mx-auto mb-3 size-10 text-muted" />

            <p className="font-medium">Todavía no tienes fotografías</p>

            <p className="mt-2 text-sm text-muted">Agrega imágenes para mejorar tu publicación.</p>
          </div>
        )}

        {canUploadImage && (
          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-medium">Seleccionar fotografía</span>

              <input
                ref={imageInputRef}
                type="file"
                accept={mediaConfig.images.accept}
                disabled={loading}
                onChange={(event) => selectImage(event.target.files?.[0] ?? null)}
                className={fileInputClassName}
              />
            </label>

            <p className="text-xs text-muted">
              JPG, JPEG, PNG y WebP. Máximo {mediaConfig.images.maxSizeMB} MB por fotografía. Las
              imágenes se optimizan automáticamente.
            </p>

            {imageFile && (
              <div className="rounded-lg bg-background p-3 text-sm">
                <p className="break-all font-medium">{imageFile.name}</p>

                <p className="mt-1 text-muted">{formatFileSize(imageFile.size)}</p>
              </div>
            )}

            <Button
              type="button"
              variant="primary"
              disabled={loading || !imageFile}
              onClick={() => handleUpload('image')}
            >
              <Upload className="size-4" />
              Cargar fotografía
            </Button>
          </div>
        )}

        {product.images.length >= mediaConfig.images.maxFiles && (
          <p className="rounded-lg bg-info-background p-3 text-sm text-info-foreground">
            Alcanzaste el máximo de fotografías permitidas. Puedes eliminar una para agregar otra.
          </p>
        )}
      </section>

      {/* Recurso digital */}

      {product.type === 'DIGITAL' && (
        <section className={sectionClassName}>
          <div>
            <h2 className="text-lg font-semibold">Archivo del recurso digital</h2>

            <p className="mt-1 text-sm text-muted">Formato establecido: {product.fileFormat}</p>
          </div>

          {product.files.map((file) => (
            <div
              key={file.id}
              className="flex items-start gap-4 rounded-lg border border-border bg-background p-4"
            >
              <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-accent">
                <FileText className="size-6 text-accent-foreground" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="break-all font-semibold">{file.originalName}</p>

                <p className="mt-1 text-sm text-muted">{formatFileSize(file.sizeBytes)}</p>

                <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-success-foreground">
                  <CheckCircle2 className="size-4" />
                  Archivo cargado
                </span>
              </div>
            </div>
          ))}

          {product.files.length > 0 && (
            <div className="rounded-lg bg-info-background p-4 text-sm text-info-foreground">
              El recurso está almacenado de forma privada. No se permite sustituirlo después de su
              publicación para proteger a los compradores.
            </div>
          )}

          {canUploadDigital && (
            <div className="space-y-4">
              <div className="rounded-lg border border-dashed border-border p-8 text-center">
                <FileUp className="mx-auto mb-3 size-10 text-muted" />

                <p className="font-medium">Archivo digital pendiente</p>

                <p className="mt-2 text-sm text-muted">
                  Selecciona el documento que deseas vender.
                </p>
              </div>

              <label className="block space-y-2">
                <span className="text-sm font-medium">
                  Seleccionar archivo {product.fileFormat}
                </span>

                <input
                  ref={digitalInputRef}
                  type="file"
                  accept={`.${product.fileFormat?.toLowerCase()}`}
                  disabled={loading}
                  onChange={(event) => selectDigital(event.target.files?.[0] ?? null)}
                  className={fileInputClassName}
                />
              </label>

              <p className="text-xs text-muted">
                Máximo {mediaConfig.digital.maxSizeMB} MB. El archivo conservará su contenido
                original.
              </p>

              {digitalFile && (
                <div className="rounded-lg bg-background p-3 text-sm">
                  <p className="break-all font-medium">{digitalFile.name}</p>

                  <p className="mt-1 text-muted">{formatFileSize(digitalFile.size)}</p>
                </div>
              )}

              <div className="rounded-lg bg-warning-background p-4 text-sm text-warning-foreground">
                Verifica que tienes autorización para comercializar este material. Después de
                cargarlo correctamente, la publicación quedará disponible para comprar.
              </div>

              <Button
                type="button"
                variant="primary"
                disabled={loading || !digitalFile}
                onClick={() => handleUpload('digital')}
              >
                <Upload className="size-4" />
                Cargar archivo y publicar
              </Button>
            </div>
          )}

          {!canUploadDigital && product.files.length === 0 && (
            <p className="text-sm text-muted">
              No es posible cargar archivos en el estado actual de la publicación.
            </p>
          )}
        </section>
      )}

      {/* Progreso de carga */}

      {loading && (
        <div
          role="status"
          className="sticky bottom-4 space-y-3 rounded-xl border border-border bg-surface p-5 shadow-lg"
        >
          <div className="flex items-center gap-3">
            <LoaderCircle className="size-5 animate-spin text-primary" />

            <p className="flex-1 text-sm font-semibold">
              {progress === null
                ? 'Actualizando publicación...'
                : progress === 100
                  ? 'Procesando archivo en el servidor...'
                  : 'Cargando archivo...'}
            </p>

            {progress !== null && <span className="text-sm font-semibold">{progress}%</span>}
          </div>

          {progress !== null && (
            <progress
              value={progress}
              max={100}
              aria-label="Progreso de carga"
              className="h-3 w-full accent-primary"
            />
          )}

          <p className="text-xs text-muted">
            No cierres ni recargues esta página mientras se completa la operación.
          </p>
        </div>
      )}
    </div>
  );
}
