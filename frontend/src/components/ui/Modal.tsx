'use client';

import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

export function Modal({ title, description, children, onCancel }: {
  title: string; description: string; children: ReactNode; onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={titleId} aria-describedby={descriptionId}
      onCancel={event => { event.preventDefault(); onCancel(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border border-border bg-surface p-6 text-foreground shadow-xl backdrop:bg-black/60">
      <h2 id={titleId} className="text-xl font-bold">{title}</h2>
      <p id={descriptionId} className="mt-3 break-words text-sm text-muted">{description}</p>
      {children}
    </dialog>
  );
}
