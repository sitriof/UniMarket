'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { useShopping } from '@/features/shopping/ShoppingProvider';

type Unread = { count: number; authenticated: boolean };
function AuthenticatedMessageLink() {
  const [state, setState] = useState<Unread>({ count: 0, authenticated: true });
  useEffect(() => {
    let active = true;
    let request: AbortController | null = null;
    let queued = false;
    async function refresh() {
      if (!active || document.visibilityState !== 'visible') return;
      if (request) { queued = true; return; }
      const controller = new AbortController();
      request = controller;
      try {
        const response = await fetch('/api/v1/messages/unread', { cache: 'no-store', credentials: 'same-origin', signal: controller.signal });
        if (response.ok) {
          const result = await response.json() as { data: Unread };
          if (active) setState(result.data);
        }
      } catch { /* Keep the last known counter on transient errors. */ }
      finally {
        request = null;
        if (active && queued) { queued = false; void refresh(); }
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener('unimarket:messages', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      request?.abort();
      window.clearInterval(timer);
      window.removeEventListener('unimarket:messages', refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  if (!state.authenticated) return null;
  return <Link href="/mi-cuenta/mensajes" aria-label={`Mensajes (${state.count} sin leer)`} title="Mis mensajes" className="relative flex size-11 items-center justify-center rounded-lg hover:bg-secondary-hover"><MessageCircle className="size-5" aria-hidden="true"/>{state.count > 0 && <span className="absolute right-0 top-0 rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">{state.count > 99 ? '99+' : state.count}</span>}</Link>;
}
export function MessageLink() {
  const shopping = useShopping();
  return shopping?.authenticated ? <AuthenticatedMessageLink /> : null;
}
