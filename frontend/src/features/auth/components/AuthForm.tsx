'use client';

import { hardNavigate } from '@/lib/hard-navigation.client';

import { useState, useRef } from 'react';
import type { FormEvent } from 'react';

import Link from 'next/link';

import { Eye, EyeOff, LoaderCircle, AlertCircle } from 'lucide-react';

import { trackGaPrivate } from '@/features/analytics/ga4';
import { flashSuccess } from '@/components/providers/FeedbackProvider';

import { Button } from '@/components/ui/Button';

import type { AuthMode, AuthResponse } from '../types/auth';
import type { LegalVersions } from '@/config/legal';

interface AuthFormProps {
  mode: AuthMode;
  legalVersions?: LegalVersions;
  initialReferral?: string;
}

const inputClassName =
  'w-full rounded-lg border border-input-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus:border-focus-ring focus:ring-2 focus:ring-focus-ring/20';

export function AuthForm({ mode, legalVersions, initialReferral='' }: AuthFormProps) {
  const isRegister = mode === 'register';

  const [name, setName] = useState('');
  const [referralCode,setReferralCode]=useState(initialReferral);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms,setAcceptTerms]=useState(false);
  const [acceptPrivacy,setAcceptPrivacy]=useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const submitLock = useRef(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLock.current) return;

    setError('');

    if (isRegister && password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (isRegister && (!acceptTerms || !acceptPrivacy || !legalVersions)) {setError('Lee y acepta los documentos de uso para continuar.');return;}

    submitLock.current = true;
    setLoading(true);
    let navigating = false;

    try {
      const endpoint = isRegister ? '/api/v1/auth/register' : '/api/v1/auth/login';

      const payload = isRegister ? { name, email, password, acceptTerms, acceptPrivacy, legalVersions, referralCode } : { email, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });

      const result: AuthResponse = await response.json();

      if (!response.ok) {
        const fieldError = Object.values(result.errors ?? {}).flat()[0];

        setError(fieldError || result.message || 'No se pudo completar la solicitud.');

        return;
      }

      trackGaPrivate(isRegister?'sign_up':'login',{method:'email'});
      flashSuccess(isRegister ? 'Cuenta creada correctamente.' : 'Sesión iniciada correctamente.');
      hardNavigate('/');
      navigating = true;
    } catch {
      setError('No se pudo conectar con UniMarket. Inténtalo nuevamente.');
    } finally {
      if (!navigating) { submitLock.current = false; setLoading(false); }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-error-background p-3 text-sm text-error-foreground"
        >
          <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {isRegister && (
        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-medium">
            Nombre completo
          </label>

          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Escribe tu nombre completo"
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={3}
            maxLength={120}
            required
            disabled={loading}
            className={inputClassName}
          />
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-medium">
          Correo electrónico
        </label>

        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="correo@ejemplo.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
          required
          disabled={loading}
          className={inputClassName}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium">
          Contraseña
        </label>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            placeholder="Escribe tu contraseña"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={isRegister ? 8 : 1}
            maxLength={128}
            required
            disabled={loading}
            className={`${inputClassName} pr-12`}
          />

          <button
            type="button"
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 flex items-center px-4 text-muted"
          >
            {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>

        {isRegister && <p className="text-xs text-muted">Utiliza al menos 8 caracteres.</p>}
      </div>

      {isRegister && (
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="block text-sm font-medium">
            Confirmar contraseña
          </label>

          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repite tu contraseña"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            maxLength={128}
            required
            disabled={loading}
            className={inputClassName}
          />
        </div>
      )}

      {isRegister && <div className="space-y-2 rounded-xl border border-border bg-background p-4"><label htmlFor="referralCode" className="block text-sm font-semibold">Código de invitación (opcional)</label><input id="referralCode" name="referralCode" autoComplete="off" maxLength={40} value={referralCode} onChange={e=>setReferralCode(e.target.value.toUpperCase())} disabled={loading} className={inputClassName} placeholder="UNI-…"/><p className="text-xs text-muted">Si alguien te invitó, puedes reconocer su invitación. No afecta tus precios ni genera dinero.</p></div>}
      {isRegister && <section className="space-y-3 rounded-xl border border-border bg-background p-4">
        <p className="text-sm font-bold">Acuerdos de uso</p>
        <p className="text-xs text-muted">Proyecto académico · Operaciones simuladas, sin dinero real.</p>
        <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" required checked={acceptTerms} onChange={e=>setAcceptTerms(e.target.checked)} disabled={loading||!legalVersions} className="mt-1 size-5 shrink-0 accent-secondary"/><span>He leído y acepto los <Link className="font-semibold underline underline-offset-4" href="/informacion/terminos" target="_blank" rel="noopener noreferrer">términos y condiciones</Link>{legalVersions&&` (v${legalVersions.terminos.version})`}.</span></label>
        <label className="flex cursor-pointer items-start gap-3 text-sm"><input type="checkbox" required checked={acceptPrivacy} onChange={e=>setAcceptPrivacy(e.target.checked)} disabled={loading||!legalVersions} className="mt-1 size-5 shrink-0 accent-secondary"/><span>He leído la <Link className="font-semibold underline underline-offset-4" href="/informacion/privacidad" target="_blank" rel="noopener noreferrer">política de privacidad</Link>{legalVersions&&` (v${legalVersions.privacidad.version})`} y autorizo el tratamiento necesario para esta prueba.</span></label>
        {!legalVersions&&<p role="alert" className="text-sm text-error">Registro temporalmente no disponible: faltan documentos publicados.</p>}
      </section>}
      <Button type="submit" variant="primary" size="lg" disabled={loading||(isRegister&&(!acceptTerms||!acceptPrivacy||!legalVersions))} className="w-full">
        {loading ? (
          <>
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            Procesando...
          </>
        ) : isRegister ? (
          'Crear cuenta'
        ) : (
          'Iniciar sesión'
        )}
      </Button>

      <p className="text-center text-sm text-muted">
        {isRegister ? '¿Ya tienes una cuenta? ' : '¿Todavía no tienes cuenta? '}

        <Link
          href={isRegister ? '/iniciar-sesion' : '/registro'}
          className="font-semibold text-foreground underline underline-offset-4 hover:text-info"
        >
          {isRegister ? 'Inicia sesión' : 'Regístrate'}
        </Link>
      </p>
    </form>
  );
}
