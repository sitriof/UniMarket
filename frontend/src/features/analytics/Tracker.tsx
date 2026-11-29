'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BarChart3, ShieldCheck } from 'lucide-react';
import { campaignChannel, channels, pageKind, preferenceCookie, referralChannel, type Channel } from './constants';
import { gaConfigured, gaPreferenceCookie, stopGa, trackGaPage, clearPendingGaPurchases } from './ga4';

const storageKey = 'um_analytics_channel';
type Consent = 'yes' | 'no' | null;

function preference(name: string): Consent {
  const raw = document.cookie.split(';').map(s => s.trim()).find(s => s.startsWith(name + '='))?.split('=')[1];
  return raw === '1' ? 'yes' : raw === '0' ? 'no' : null;
}

function savePreference(name: string, accept: boolean) {
  document.cookie = `${name}=${accept ? '1' : '0'}; Path=/; Max-Age=15552000; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}`;
}

export function AnalyticsPreferences() {
  return <button type="button" className="cursor-pointer text-sm text-gray-300 underline-offset-4 hover:text-primary hover:underline" onClick={() => window.dispatchEvent(new Event('um:analytics-preferences'))}>Preferencias de analítica</button>;
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const params = useSearchParams();
  const source = params.get('utm_source') ?? '', medium = params.get('utm_medium') ?? '';
  const [consent, setConsent] = useState<Consent>(null);
  const [gaConsent, setGaConsent] = useState<Consent>(null);
  const [open, setOpen] = useState(false);
  const last = useRef('');
  const gaLast = useRef('');

  useEffect(() => {
    function sync() {
      const p = preference(preferenceCookie);
      const g = preference(gaPreferenceCookie);
      setConsent(p);
      setGaConsent(g);
      if (p !== 'yes' || g !== 'yes') stopGa();
      if (p === null || (gaConfigured && p === 'yes' && g === null)) setOpen(true);
    }
    const timer = window.setTimeout(sync, 0);
    const handler = () => setOpen(true);
    window.addEventListener('um:analytics-preferences', handler);
    window.addEventListener('focus', sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('um:analytics-preferences', handler);
      window.removeEventListener('focus', sync);
    };
  }, []);

  function choose(internal: boolean, google: boolean) {
    const revokeGoogle = preference(gaPreferenceCookie) === 'yes' && !google;
    savePreference(preferenceCookie, internal);
    if (gaConfigured) savePreference(gaPreferenceCookie, google);
    if (!internal) {
      try { sessionStorage.removeItem(storageKey); } catch { /* Storage unavailable. */ }
      last.current = '';
    }
    if (!google) {
      clearPendingGaPurchases();
      stopGa(true);
      gaLast.current = '';
    }
    setConsent(internal ? 'yes' : 'no');
    setGaConsent(google ? 'yes' : 'no');
    setOpen(false);
    window.dispatchEvent(new Event('um:ga-consent-changed'));
    // Unload the already executed third-party script after revocation.
    if (revokeGoogle) location.reload();
  }

  useEffect(() => {
    const kind = pageKind(pathname);
    if (consent !== 'yes' || !kind) {
      last.current = '';
      gaLast.current = '';
      stopGa();
      return;
    }
    const explicit = campaignChannel(source, medium);
    let previous: Channel | null = null;
    try { const saved = sessionStorage.getItem(storageKey); previous = channels.find(x => x === saved) ?? null; } catch { /* Storage unavailable. */ }
    const channel = explicit ?? previous ?? referralChannel(document.referrer, location.origin);
    try { sessionStorage.setItem(storageKey, channel); } catch { /* Storage unavailable. */ }
    const key = pathname + '|' + channel;
    if (last.current !== key) {
      last.current = key;
      void fetch('/api/v1/analytics/view', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ page: kind, channel }), keepalive: true }).catch(() => {});
    }
    if (gaConsent !== 'yes' || !gaConfigured) {
      gaLast.current = '';
      stopGa();
      return;
    }
    if (gaLast.current !== pathname) {
      gaLast.current = pathname;
      trackGaPage(kind, channel);
    }
  }, [consent, gaConsent, pathname, source, medium]);

  if (!open) return null;
  return (
    <aside aria-label="Preferencias de analítica" className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl rounded-2xl border border-border bg-surface p-4 shadow-xl sm:p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent"><BarChart3 className="size-6" /></span>
        <div className="min-w-0 space-y-2">
          <h2 className="font-bold">Ayúdanos a mejorar UniMarket</h2>
          <p className="text-sm text-muted">La analítica interna cuenta vistas de páginas públicas y canales de llegada de forma agregada.</p>
          {gaConfigured && <p className="text-sm text-muted">Si autorizas también Google Analytics, Google recibirá información técnica de navegación y utilizará cookies e identificadores de medición para elaborar estadísticas. Medimos también acciones comerciales, importes y referencias técnicas de pedidos de prueba. No enviamos deliberadamente datos de cuenta, mensajes ni credenciales o instrumentos de pago.</p>}
          <p className="text-xs text-muted"><ShieldCheck className="mr-1 inline size-4" /> Puedes cambiar tu elección en el pie de página. <Link href="/informacion/privacidad" className="font-semibold underline">Política de privacidad</Link></p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 sm:justify-end">
        <button type="button" onClick={() => choose(false, false)} className="min-h-11 flex-1 cursor-pointer rounded-lg border border-border bg-background px-4 text-sm font-semibold hover:bg-accent sm:flex-none">Solo necesarias</button>
        <button type="button" onClick={() => choose(true, false)} className="min-h-11 flex-1 cursor-pointer rounded-lg border border-border bg-background px-4 text-sm font-semibold hover:bg-accent sm:flex-none">{gaConfigured ? 'Solo analítica interna' : 'Permitir analítica'}</button>
        {gaConfigured && <button type="button" onClick={() => choose(true, true)} className="min-h-11 flex-1 cursor-pointer rounded-lg border border-border bg-background px-4 text-sm font-semibold hover:bg-accent sm:flex-none">Interna + Google</button>}
      </div>
    </aside>
  );
}
