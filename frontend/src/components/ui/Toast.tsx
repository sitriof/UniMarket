'use client';

import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';
export interface ToastItem { id: number; message: string; kind: 'success' | 'error' | 'info'; }
const styles = {
  success: { Icon: CheckCircle2, color: 'text-success-foreground', title: 'Operación exitosa' },
  error: { Icon: AlertCircle, color: 'text-error-foreground', title: 'No se pudo completar' },
  info: { Icon: Info, color: 'text-info-foreground', title: 'Información' },
};
export function Toast({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const { Icon, color, title } = styles[item.kind];
  return (
    <div className="pointer-events-auto flex items-start gap-3 rounded-xl border border-border bg-surface p-4 shadow-lg">
      <Icon className={cn('mt-1 size-5 shrink-0', color)} aria-hidden="true" />
      <div role={item.kind === 'error' ? 'alert' : 'status'} className="min-w-0 flex-1">
        <p className={cn('text-sm font-semibold', color)}>{title}</p>
        <p className="mt-1 break-words text-sm text-foreground">{item.message}</p>
      </div>
      <button type="button" aria-label="Cerrar notificación" onClick={onDismiss} className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-background"><X className="size-4" /></button>
    </div>
  );
}
