'use client';

import { Button } from './Button';
import { Modal } from './Modal';
import type { ConfirmOptions } from '@/components/providers/FeedbackProvider';

export function ConfirmDialog({ options, onResolve }: {
  options: ConfirmOptions; onResolve: (value: boolean) => void;
}) {
  return (
    <Modal title={options.title} description={options.description} onCancel={() => onResolve(false)}>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="outline" autoFocus onClick={() => onResolve(false)}>Cancelar</Button>
        <Button variant={options.danger ? 'danger' : 'primary'} onClick={() => onResolve(true)}>{options.confirmLabel ?? 'Confirmar'}</Button>
      </div>
    </Modal>
  );
}
