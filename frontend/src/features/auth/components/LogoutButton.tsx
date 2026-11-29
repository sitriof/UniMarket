'use client';

import { hardNavigate } from '@/lib/hard-navigation.client';

import { useState, useRef } from 'react';

import { LogOut, LoaderCircle } from 'lucide-react';

import { flashSuccess } from '@/components/providers/FeedbackProvider';

import { Button } from '@/components/ui/Button';

export function LogoutButton() {
  const [loading, setLoading] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState('');

  async function handleLogout() {
    if (lock.current) return;
    lock.current = true;

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/v1/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });

      if (!response.ok) {
        throw new Error('Logout failed');
      }

      flashSuccess('Sesión cerrada correctamente.');
      hardNavigate('/iniciar-sesion');
    } catch {
      setError('No se pudo cerrar la sesión.');
      lock.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button type="button" variant="outline" disabled={loading} onClick={handleLogout}>
        {loading ? <LoaderCircle className="size-4 animate-spin" /> : <LogOut className="size-4" />}

        {loading ? 'Cerrando sesión...' : 'Cerrar sesión'}
      </Button>

      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
