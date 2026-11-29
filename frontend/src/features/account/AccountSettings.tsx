'use client';

import { hardNavigate } from '@/lib/hard-navigation.client';

import { useId, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, AlertCircle, CheckCircle2, ChevronRight, Eye, EyeOff, FileText, LockKeyhole, Mail, Monitor, ShieldCheck, UserRound, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useConfirm, useToast, flashSuccess } from '@/components/providers/FeedbackProvider';
import { shoppingRequest, errorMessage } from '@/features/shopping/client';
import { type AccountInfo, passwordChecks, nameCanSave, emailCanSave, otherSessionCount } from './security-display';

const field = 'mt-2 w-full min-w-0 rounded-xl border border-input-border bg-surface px-4 py-3 text-sm focus:border-focus-ring focus:ring-2 focus:ring-focus-ring/20 disabled:opacity-60';
const sections = [
  { id: 'datos-personales', label: 'Información personal', icon: UserRound },
  { id: 'correo', label: 'Correo electrónico', icon: Mail },
  { id: 'contrasena', label: 'Contraseña', icon: LockKeyhole },
  { id: 'sesiones', label: 'Sesiones activas', icon: Monitor },
  { id: 'privacidad', label: 'Privacidad y datos', icon: ShieldCheck },
] as const;
type Action = 'name' | 'email' | 'password' | 'closeOthers';

function Secret({ label, value, setValue, newSecret = false }: { label: string; value: string; setValue: (v: string) => void; newSecret?: boolean }) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  return <div>
    <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
    <div className="relative">
      <input id={id} className={field + ' pr-14'} type={visible ? 'text' : 'password'} autoComplete={newSecret ? 'new-password' : 'current-password'} value={value} onChange={e => setValue(e.target.value)} required maxLength={128} minLength={newSecret ? 12 : 1}/>
      <button type="button" className="absolute bottom-0 right-0 flex h-11 w-12 items-center justify-center rounded-xl text-muted hover:bg-background" aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`} aria-pressed={visible} onClick={() => setVisible(v => !v)}>{visible ? <EyeOff className="size-5"/> : <Eye className="size-5"/>}</button>
    </div>
  </div>;
}

function Panel({ id, icon: Icon, title, description, children }: { id: string; icon: typeof UserRound; title: string; description: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-titulo`} className="scroll-mt-5 space-y-5 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
    <div className="flex items-start gap-3 border-b border-border pb-5 sm:gap-4">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground"><Icon className="size-6"/></div>
      <div className="min-w-0"><h2 id={`${id}-titulo`} className="text-lg font-bold sm:text-xl">{title}</h2><p className="mt-1 text-sm leading-relaxed text-muted">{description}</p></div>
    </div>
    {children}
  </section>;
}

function Notice({ children, warning = false }: { children: ReactNode; warning?: boolean }) {
  return <div className={`flex items-start gap-3 rounded-xl p-4 text-sm leading-relaxed ${warning ? 'bg-warning-background text-warning-foreground' : 'bg-background text-muted'}`}>
    {warning ? <AlertCircle className="mt-0.5 size-5 shrink-0"/> : <ShieldCheck className="mt-0.5 size-5 shrink-0"/>}<div className="min-w-0">{children}</div>
  </div>;
}

function SubmitButton({ busy, action, children, disabled = false, outline = false }: { busy: Action | '', action: Action, children: ReactNode, disabled?: boolean, outline?: boolean }) {
  return <Button type="submit" variant={outline ? 'outline' : 'primary'} className="w-full sm:w-auto" disabled={!!busy || disabled}>{busy === action ? <><LoaderCircle className="size-4 motion-safe:animate-spin"/> Procesando…</> : children}</Button>;
}

export function AccountSettings({ info }: { info: AccountInfo }) {
  const [name, setName] = useState(info.name);
  const [email, setEmail] = useState('');
  const [emailPass, setEmailPass] = useState('');
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [again, setAgain] = useState('');
  const [sessionPass, setSessionPass] = useState('');
  const [busy, setBusy] = useState<Action | ''>('');
  const [feedback, setFeedback] = useState<{action: Action; message: string; error: boolean} | null>(null);
  const lock = useRef(false);
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const checks = passwordChecks(oldPass, newPass, again);
  const otherSessions = otherSessionCount(info.activeSessions);

  async function submit(e: FormEvent<HTMLFormElement>, action: Action, data: Record<string, string>) {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(action);
    setFeedback(null);
    try {
      if (action === 'password' && !Object.values(checks).every(Boolean)) throw new Error('Revisa los requisitos de la nueva contraseña.');
      if (action === 'email' && !info.canChangeEmail) throw new Error('El cambio de correo no está disponible.');
      if (action !== 'name' && !await confirm({
        title: action === 'closeOthers' ? 'Cerrar otras sesiones' : 'Confirmar cambio de seguridad',
        description: action === 'closeOthers' ? 'Se cerrarán las demás sesiones de tu cuenta. Esta sesión seguirá abierta.' : 'Se cerrarán todas tus sesiones. Deberás iniciar sesión de nuevo con tus datos actualizados.',
        confirmLabel: action === 'closeOthers' ? 'Cerrar otras sesiones' : 'Confirmar cambio',
      })) return;
      const result = await shoppingRequest<{ reauth: boolean; closed: number }>('users/me/account', 'PATCH', { action, ...data });
      if (result.reauth) {
        flashSuccess('Datos actualizados. Inicia sesión nuevamente.');
        hardNavigate('/iniciar-sesion');
        return;
      }
      if (action === 'name') setName(name.trim());
      const message = action === 'closeOthers' ? 'Las demás sesiones se han cerrado.' : 'Nombre actualizado correctamente.';
      setFeedback({ action, message, error: false });
      toast.success(message);
      router.refresh();
    } catch (e) {
      const message = errorMessage(e);
      setFeedback({ action, message, error: true });
      toast.error(message);
    } finally {
      // Never persist passwords. Clear all password fields after the operation.
      setEmailPass(''); setOldPass(''); setNewPass(''); setAgain(''); setSessionPass('');
      lock.current = false; setBusy('');
    }
  }

  function result(action: Action) {
    if (feedback?.action !== action) return null;
    return <p role={feedback.error ? 'alert' : 'status'} className={`rounded-lg p-3 text-sm ${feedback.error ? 'bg-error-background text-error-foreground' : 'bg-success-background text-success-foreground'}`}>{feedback.message}</p>;
  }

  return <div className="space-y-5">
    <div className="grid gap-3 sm:grid-cols-3">
      <article className="rounded-2xl border border-border bg-surface p-5 shadow-sm"><UserRound className="mb-3 size-6 text-primary-hover"/><p className="text-xs font-semibold uppercase tracking-wide text-muted">Cuenta</p><p className="mt-1 text-lg font-bold">Activa</p><p className="mt-1 text-xs text-muted">Acceso a tu cuenta UniMarket</p></article>
      <article className="rounded-2xl border border-border bg-surface p-5 shadow-sm"><Mail className="mb-3 size-6 text-primary-hover"/><p className="text-xs font-semibold uppercase tracking-wide text-muted">Correo electrónico</p><p className={`mt-1 text-lg font-bold ${info.emailVerified ? 'text-success-foreground' : 'text-foreground'}`}>{info.emailVerified ? 'Verificado' : 'Sin verificar'}</p><p className="mt-1 text-xs text-muted">{info.canChangeEmail ? 'Cambio local habilitado' : 'Cambio de correo no habilitado'}</p></article>
      <article className="rounded-2xl border border-border bg-surface p-5 shadow-sm"><Monitor className="mb-3 size-6 text-primary-hover"/><p className="text-xs font-semibold uppercase tracking-wide text-muted">Sesiones vigentes</p><p className="mt-1 text-2xl font-bold tabular-nums">{info.activeSessions}</p><p className="mt-1 text-xs text-muted">Incluye la sesión actual</p></article>
    </div>
    <div className="grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="space-y-4 lg:sticky lg:top-5">
        <nav aria-label="Secciones de configuración" className="rounded-2xl border border-border bg-surface p-3 shadow-sm">
          <p className="px-3 py-2 text-xs font-bold uppercase tracking-wide text-muted">Configuración de cuenta</p>
          <ul className="space-y-1">{sections.map(({id,label,icon:Icon}) => <li key={id}><a href={`#${id}`} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-accent"><Icon className="size-5 shrink-0 text-muted"/><span className="flex-1">{label}</span><ChevronRight className="size-4 shrink-0 text-muted"/></a></li>)}</ul>
        </nav>
        <div className="rounded-2xl bg-secondary p-5 text-white"><ShieldCheck className="size-7 text-primary"/><h2 className="mt-3 font-bold">Protege tu cuenta</h2><p className="mt-2 text-sm leading-relaxed text-gray-300">Usa una contraseña única y no compartas tus credenciales con otros usuarios.</p><Link href="/mi-cuenta/soporte" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Solicitar ayuda <ArrowRight className="size-4"/></Link></div>
      </aside>
      <div className="min-w-0 space-y-5">
        <Panel id="datos-personales" icon={UserRound} title="Información personal" description="Tu nombre también aparece en tu perfil público y en tus publicaciones.">
          <form onSubmit={e => submit(e, 'name', { name })}>
            <fieldset disabled={!!busy} className="space-y-4">
              <label className="block text-sm font-semibold">Nombre completo<input className={field} value={name} onChange={e => setName(e.target.value)} required minLength={3} maxLength={120} autoComplete="name"/></label>
              <p className="text-right text-xs tabular-nums text-muted">{name.length}/120</p>
              <div className="flex flex-wrap items-center gap-2"><SubmitButton busy={busy} action="name" disabled={!nameCanSave(name, info.name)}>Guardar nombre</SubmitButton><Button variant="ghost" disabled={name === info.name} onClick={() => {setName(info.name); setFeedback(null);}}>Descartar cambios</Button></div>
              {result('name')}
            </fieldset>
          </form>
          <Link href="/mi-cuenta/perfil" className="inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4">Editar información académica y fotografía <ArrowRight className="size-4"/></Link>
        </Panel>
        <Panel id="correo" icon={Mail} title="Correo electrónico" description="Es la dirección que utilizas para iniciar sesión. No se muestra en el perfil público.">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-background p-4"><div className="min-w-0"><p className="text-xs text-muted">Dirección actual</p><p className="mt-1 break-all font-semibold">{info.email}</p></div><span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${info.emailVerified ? 'bg-success-background text-success-foreground' : 'bg-accent text-accent-foreground'}`}>{info.emailVerified ? <CheckCircle2 className="size-4"/> : <AlertCircle className="size-4"/>}{info.emailVerified ? 'Verificado' : 'Sin verificar'}</span></div>
          {info.canChangeEmail ? <>
            <Notice warning><strong>Entorno de desarrollo.</strong> La nueva dirección no se verificará por correo. Comprueba que esté escrita correctamente. Al cambiarla se cerrarán todas las sesiones.</Notice>
            <form onSubmit={e => submit(e, 'email', { email, currentPassword: emailPass })}><fieldset disabled={!!busy} className="space-y-4">
              <label className="block text-sm font-semibold">Nuevo correo electrónico<input type="email" autoComplete="email" className={field} required maxLength={254} value={email} onChange={e => setEmail(e.target.value)}/></label>
              <Secret label="Contraseña actual" value={emailPass} setValue={setEmailPass}/>
              <SubmitButton busy={busy} action="email" disabled={!emailCanSave(email, info.email) || !emailPass}>Cambiar correo</SubmitButton>{result('email')}
            </fieldset></form>
          </> : <Notice>El cambio de correo requiere un mecanismo de verificación por email. Esta opción no está habilitada para tu cuenta actualmente.</Notice>}
        </Panel>
        <Panel id="contrasena" icon={LockKeyhole} title="Cambiar contraseña" description="Elige una contraseña larga y exclusiva para UniMarket.">
          <form onSubmit={e => submit(e, 'password', { currentPassword: oldPass, newPassword: newPass, confirmPassword: again })}><fieldset disabled={!!busy} className="space-y-4">
            <Secret label="Contraseña actual" value={oldPass} setValue={setOldPass}/>
            <div className="grid gap-4 sm:grid-cols-2"><Secret label="Nueva contraseña" value={newPass} setValue={setNewPass} newSecret/><Secret label="Confirmar nueva contraseña" value={again} setValue={setAgain} newSecret/></div>
            <div className="rounded-xl border border-border bg-background p-4"><p className="mb-3 text-sm font-semibold">Requisitos básicos</p><ul className="space-y-2" aria-live="polite">{[{done:checks.length,label:'Entre 12 y 128 caracteres'},{done:checks.different,label:'Distinta de la contraseña actual ingresada'},{done:checks.matches,label:'Las contraseñas nuevas coinciden'}].map(item => <li key={item.label} className={`flex items-center gap-2 text-sm ${item.done ? 'text-success-foreground' : 'text-muted'}`}>{item.done ? <CheckCircle2 className="size-4 shrink-0"/> : <span aria-hidden="true" className="size-4 shrink-0 rounded-full border border-muted"/>}<span className="sr-only">{item.done ? 'Cumplido: ' : 'Pendiente: '}</span>{item.label}</li>)}</ul><p className="mt-3 text-xs text-muted">Estos indicadores son orientativos. El servidor también valida la contraseña actual y rechaza algunas contraseñas predecibles.</p></div>
            <Notice warning>Al actualizar la contraseña se cerrarán todas tus sesiones, incluida esta. Deberás iniciar sesión nuevamente.</Notice>
            <SubmitButton busy={busy} action="password" disabled={!oldPass || !Object.values(checks).every(Boolean)}>Cambiar contraseña</SubmitButton>{result('password')}
          </fieldset></form>
        </Panel>
        <Panel id="sesiones" icon={Monitor} title="Sesiones activas" description="Consulta los accesos no vencidos a tu cuenta y revoca los demás cuando lo necesites.">
          <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-secondary p-4 text-white"><Monitor className="mb-3 size-6 text-primary"/><p className="text-xs text-gray-300">Sesión actual</p><p className="mt-1 text-lg font-bold">Activa</p></div><div className="rounded-xl bg-accent p-4 text-accent-foreground"><Monitor className="mb-3 size-6"/><p className="text-xs">Otras sesiones vigentes</p><p className="mt-1 text-2xl font-bold tabular-nums">{otherSessions}</p></div></div>
          <p className="text-xs leading-relaxed text-muted">El conteo incluye sesiones no vencidas; no identifica dispositivos, ubicaciones ni actividad en tiempo real.</p>
          {info.activeSessions > 1 ? <form onSubmit={e => submit(e, 'closeOthers', { currentPassword: sessionPass })}><fieldset disabled={!!busy} className="space-y-4"><Secret label="Contraseña actual" value={sessionPass} setValue={setSessionPass}/><SubmitButton busy={busy} action="closeOthers" outline disabled={!sessionPass}>Cerrar otras sesiones</SubmitButton></fieldset></form> : <p className="flex items-center gap-2 text-sm text-muted"><CheckCircle2 className="size-5 shrink-0 text-success"/> No hay otras sesiones vigentes.</p>}
          {result('closeOthers')}
          <Button variant="ghost" disabled={!!busy} onClick={() => router.refresh()}>Actualizar conteo</Button>
        </Panel>
        <Panel id="privacidad" icon={ShieldCheck} title="Privacidad y datos" description="Consulta los documentos de la comunidad y los canales de atención disponibles.">
          <div className="grid gap-3 sm:grid-cols-2">{[{href:'/informacion/privacidad',label:'Política de privacidad'},{href:'/informacion/terminos',label:'Términos y condiciones'},{href:'/informacion/uso-aceptable',label:'Normas de la comunidad'},{href:'/mi-cuenta/soporte',label:'Soporte y reportes'}].map(item => <Link key={item.href} href={item.href} className="flex min-h-14 items-center gap-3 rounded-xl border border-border p-3 text-sm font-semibold transition hover:border-primary-hover hover:bg-accent"><FileText className="size-5 shrink-0 text-muted"/><span className="flex-1">{item.label}</span><ArrowRight className="size-4 shrink-0"/></Link>)}</div>
          <Notice>Consulta la política de privacidad para conocer el tratamiento de datos y los canales para realizar solicitudes.</Notice>
        </Panel>
      </div>
    </div>
  </div>;
}
