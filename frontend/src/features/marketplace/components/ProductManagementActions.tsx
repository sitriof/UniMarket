'use client';

import { hardNavigate } from '@/lib/hard-navigation.client';

import { useState, useTransition, useRef } from 'react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Pencil, PauseCircle, PlayCircle, LoaderCircle, FolderOpen, Trash2 } from 'lucide-react';

import { useConfirm, useToast } from '@/components/providers/FeedbackProvider';

import { retirementBlock } from '../services/retirement-rules';
import { Button } from '@/components/ui/Button';

import type { ProductStatus } from '@/generated/prisma/enums';

interface ProductManagementActionsProps {
  productId: string;
  status: ProductStatus;
  pendingReservation?: boolean;
  moderated?: boolean;
  openActivity?: boolean;
}

export function ProductManagementActions({ productId, status, pendingReservation = false, moderated = false, openActivity = false }: ProductManagementActionsProps) {
  const router = useRouter();
  const confirm = useConfirm();
  const toast = useToast();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, startTransition] = useTransition();
  const lock = useRef(false);

  const canEdit = ['DRAFT', 'AVAILABLE', 'UNAVAILABLE'].includes(status);

  const canPause = status === 'AVAILABLE';

  const canActivate = status === 'UNAVAILABLE';

  const deleteReason = retirementBlock({ moderated, reserved: status === 'RESERVED', openActivity: openActivity || pendingReservation });

  async function changeStatus(action: 'pause' | 'activate' | 'delete') {
    if (loading || refreshing || pendingReservation || lock.current || (action === 'delete' && deleteReason)) return;
    lock.current = true;

    const message =
      action === 'pause'
        ? '¿Deseas pausar esta publicación? Dejará de aparecer en el catálogo público.'
        : action === 'delete' ? 'La publicación desaparecerá de tu catálogo y no podrás reactivarla. Las compras, descargas y valoraciones anteriores se conservan.' : '¿Deseas reactivar esta publicación?';

    if (!(await confirm({ title: action === 'delete' ? 'Eliminar publicación' : action === 'pause' ? 'Pausar publicación' : 'Reactivar publicación', description: message, confirmLabel: action === 'delete' ? 'Eliminar' : action === 'pause' ? 'Pausar' : 'Reactivar', danger: action === 'delete' }))) {
      lock.current = false;
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/v1/users/me/products/${productId}${action === 'delete' ? '/eliminar' : ''}`, {
        method: action === 'activate' ? 'POST' : 'DELETE',

        credentials: 'same-origin',
      });

      const result = await response.json();

      if (response.status === 401) {
        hardNavigate('/iniciar-sesion');
        return;
      }

      if (!response.ok) {
        setError(result.message || 'No se pudo actualizar la publicación.');

        return;
      }

      toast.success(action === 'delete' ? 'Publicación eliminada.' : action === 'pause' ? 'Publicación pausada correctamente.' : 'Publicación reactivada correctamente.');
      startTransition(() => router.refresh());
    } catch {
      setError('No se pudo conectar con UniMarket.');
    } finally {
      setLoading(false);
      lock.current = false;
    }
  }

  const linkClassName =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-semibold transition hover:bg-accent';

  return (
    <div className="space-y-3 border-t border-border pt-3">
      <div className="flex flex-wrap items-center gap-2">
        {canEdit && !pendingReservation && (
          <Link href={`/mi-cuenta/publicaciones/${productId}/editar`} className={linkClassName}>
            <Pencil className="size-4" />
            Editar
          </Link>
        )}

        <Link href={`/mi-cuenta/publicaciones/${productId}/archivos`} className={linkClassName}>
          <FolderOpen className="size-4" />

          {canEdit ? 'Administrar archivos' : 'Consultar archivos'}
        </Link>

        {canPause && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading || refreshing || pendingReservation}
            onClick={() => changeStatus('pause')}
          >
            {loading || refreshing ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <PauseCircle className="size-4" />
            )}
            Pausar publicación
          </Button>
        )}

        {canActivate && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={loading || refreshing || pendingReservation}
            onClick={() => changeStatus('activate')}
          >
            {loading || refreshing ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <PlayCircle className="size-4" />
            )}
            Reactivar publicación
          </Button>
        )}

        <Button type="button" variant="danger" size="sm" disabled={loading || refreshing || !!deleteReason} onClick={() => changeStatus('delete')}><Trash2 className="size-4"/> Eliminar publicación</Button>
        {deleteReason && <p className="basis-full text-xs text-muted">{deleteReason}</p>}

        {!canEdit && (
          <p className="text-sm text-muted">La edición no está disponible para este estado.</p>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-error-background p-3 text-sm text-error-foreground"
        >
          {error}
        </p>
      )}
    </div>
  );
}
