'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Toast, type ToastItem } from '@/components/ui/Toast';

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
}
type Confirm = (options: ConfirmOptions) => Promise<boolean>;
type Notify = (message: string) => void;
interface ToastAPI { success: Notify; error: Notify; info: Notify; }
const ConfirmContext = createContext<Confirm | null>(null);
const ToastContext = createContext<ToastAPI | null>(null);
const flashKey = 'unimarket:feedback';

export function flashSuccess(message: string) {
  try { sessionStorage.setItem(flashKey, message); } catch { /* Storage may be disabled. */ }
}
export function useConfirm() {
  const value = useContext(ConfirmContext);
  if (!value) throw new Error('FeedbackProvider requerido');
  return value;
}
export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('FeedbackProvider requerido');
  return value;
}
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<ConfirmOptions | null>(null);
  const pending = useRef<((value: boolean) => void) | null>(null);
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) clearTimeout(timer);
    timers.current.delete(id);
    setItems(old => old.filter(item => item.id !== id));
  }, []);
  const notify = useCallback((message: string, kind: ToastItem['kind']) => {
    const id = ++counter.current;
    setItems(old => [...old, { id, message, kind }]);
    timers.current.set(id, setTimeout(() => dismiss(id), 6000));
  }, [dismiss]);
  const confirm = useCallback<Confirm>((options) => {
    if (pending.current) return Promise.resolve(false);
    return new Promise<boolean>(resolve => {
      pending.current = resolve;
      setDialog(options);
    });
  }, []);
  const finish = useCallback((value: boolean) => {
    const resolve = pending.current;
    pending.current = null;
    setDialog(null);
    resolve?.(value);
  }, []);
  useEffect(() => {
    const activeTimers = timers.current;
    // A deferred read avoids synchronous state updates inside an effect.
    const flashTimer = setTimeout(() => {
      try {
        const message = sessionStorage.getItem(flashKey);
        if (message) { sessionStorage.removeItem(flashKey); notify(message, 'success'); }
      } catch { /* Storage may be disabled. */ }
    }, 0);
    return () => {
      clearTimeout(flashTimer);
      activeTimers.forEach(timer => clearTimeout(timer));
      activeTimers.clear();
      pending.current?.(false);
      pending.current = null;
    };
  }, [notify]);
  return (
    <ConfirmContext.Provider value={confirm}>
      <ToastContext.Provider value={{ success: message => notify(message, 'success'), error: message => notify(message, 'error'), info: message => notify(message, 'info') }}>
        {children}
        {dialog && <ConfirmDialog options={dialog} onResolve={finish} />}
        <div className="pointer-events-none fixed inset-x-3 top-4 z-[100] flex max-h-[80vh] flex-col gap-2 overflow-auto sm:left-auto sm:right-5 sm:w-96">
          {items.map(item => <Toast key={item.id} item={item} onDismiss={() => dismiss(item.id)} />)}
        </div>
      </ToastContext.Provider>
    </ConfirmContext.Provider>
  );
}
