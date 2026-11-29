'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Camera, Save, Trash2, UserRound, GraduationCap, ShieldCheck, Eye, ExternalLink, CheckCircle2, Circle, ImagePlus, X, Settings, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useConfirm, useToast } from '@/components/providers/FeedbackProvider';
import { shoppingRequest, errorMessage } from '@/features/shopping/client';
import { Avatar } from './Avatar';
import { normalizeProfile, profileChanged, profileCompletion, photoError, type ProfileFields } from './profile-display';

type Props = { id: string; name: string; avatarKey: string | null; bio: string | null; publicProgram: string | null; publicFaculty: string | null };
const panel = 'rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6';
const fieldClass = 'mt-2 w-full rounded-xl border border-input-border bg-surface px-4 py-3 text-sm transition focus:border-focus-ring focus:ring-2 focus:ring-focus-ring/20 disabled:opacity-60';

export function ProfileEditor({ id, name, avatarKey, bio, publicProgram, publicFaculty }: Props) {
  const [saved, setSaved] = useState<ProfileFields>(() => normalizeProfile({ bio: bio ?? '', publicProgram: publicProgram ?? '', publicFaculty: publicFaculty ?? '' }));
  const [fields, setFields] = useState<ProfileFields>(saved);
  const [selected, setSelected] = useState<{ file: File; url: string } | null>(null);
  const [active, setActive] = useState<'save' | 'upload' | 'remove' | null>(null);
  const [refreshing, startTransition] = useTransition();
  const lock = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter(), toast = useToast(), confirm = useConfirm();
  const busy = active !== null || refreshing;
  const dirty = profileChanged(fields, saved);
  const completion = profileCompletion(saved, !!avatarKey);
  const preview = normalizeProfile(fields);
  // Revoke each local preview on replacement or unmount. No file is sent until upload.
  useEffect(() => { const url = selected?.url; return () => { if (url) URL.revokeObjectURL(url); }; }, [selected]);
  function clearFile() { setSelected(null); if (input.current) input.current.value = ''; }
  function pick(file: File | undefined) {
    if (!file) return;
    const invalid = photoError(file);
    if (invalid) { clearFile(); toast.error(invalid); return; }
    setSelected({ file, url: URL.createObjectURL(file) });
  }
  function update(key: keyof ProfileFields, value: string) { setFields(old => ({ ...old, [key]: value })); }
  async function run(action: 'save' | 'upload' | 'remove') {
    if (lock.current || busy || (action === 'save' && !dirty) || (action === 'upload' && !selected) || (action === 'remove' && !avatarKey)) return;
    lock.current = true; setActive(action);
    try {
      if (action === 'save') {
        const data = normalizeProfile(fields);
        await shoppingRequest('users/me/profile', 'PATCH', data);
        setFields(data); setSaved(data);
        toast.success('Información pública guardada.');
      } else {
        if (action === 'remove' && !await confirm({ title: 'Eliminar fotografía', description: 'Tu perfil volverá a mostrar tus iniciales. Podrás cargar otra imagen cuando quieras.', confirmLabel: 'Eliminar foto', danger: true })) return;
        const body = new FormData();
        if (action === 'upload' && selected) body.append('file', selected.file);
        const response = await fetch('/api/v1/users/me/profile/avatar', { method: action === 'upload' ? 'POST' : 'DELETE', credentials: 'same-origin', body: action === 'upload' ? body : undefined });
        if (response.status === 401) { router.push('/iniciar-sesion'); throw new Error('Debes iniciar sesión.'); }
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'No se pudo actualizar la fotografía.');
        clearFile(); toast.success(action === 'upload' ? 'Fotografía actualizada.' : 'Fotografía eliminada.');
      }
      startTransition(() => router.refresh());
    } catch (error) { toast.error(errorMessage(error)); }
    finally { lock.current = false; setActive(null); }
  }
  return <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px] xl:grid-cols-[minmax(0,1fr)_380px]">
    <div className="min-w-0 space-y-5">
      <section className={`${panel} space-y-5`} aria-labelledby="profile-photo-heading">
        <div className="flex items-start gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent"><Camera className="size-5"/></div><div><h2 id="profile-photo-heading" className="text-lg font-bold">Fotografía de perfil</h2><p className="mt-1 text-sm text-muted">Una imagen ayuda a que otros estudiantes te reconozcan.</p></div></div>
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-background p-4">
          {selected ? <div className="relative size-28 shrink-0 overflow-hidden rounded-full border-4 border-white bg-accent shadow-sm sm:size-32"><Image src={selected.url} alt="Vista previa de la fotografía seleccionada" fill unoptimized sizes="(min-width: 640px) 128px, 112px" className="object-cover"/></div> : <Avatar id={id} name={name} avatarKey={avatarKey} large/>}
          <div className="min-w-0 flex-1"><p className="break-words text-lg font-bold">{name}</p><p className="mt-1 text-sm text-muted">{selected ? 'Vista previa local · aún no guardada' : avatarKey ? 'Fotografía publicada' : 'Sin fotografía personalizada'}</p>{selected&&<p className="mt-2 break-all text-xs text-muted">{selected.file.name}</p>}</div>
        </div>
        <label className="block rounded-xl border border-dashed border-input-border bg-background p-4 transition hover:border-primary-hover"><span className="flex items-center gap-2 text-sm font-semibold"><ImagePlus className="size-5"/> Selecciona una fotografía</span><input ref={input} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>pick(e.target.files?.[0])} className="mt-3 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-2 file:font-semibold file:text-primary-foreground"/><span className="mt-2 block text-xs text-muted">JPG, PNG o WebP · Máximo 5 MB. Se ajustará a un formato cuadrado.</span></label>
        <div className="flex flex-wrap gap-2"><Button disabled={busy||!selected} onClick={()=>void run('upload')}><Camera className="size-4"/>{active==='upload'?'Cargando…':'Guardar fotografía'}</Button>{selected&&<Button variant="ghost" disabled={busy} onClick={clearFile}><X className="size-4"/> Descartar selección</Button>}{avatarKey&&<Button variant="outline" disabled={busy} onClick={()=>void run('remove')}><Trash2 className="size-4"/>{active==='remove'?'Procesando…':'Eliminar fotografía'}</Button>}</div>
      </section>
      <form className={`${panel} space-y-6`} onSubmit={e=>{e.preventDefault();void run('save');}}>
        <div className="flex items-start gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent"><GraduationCap className="size-6"/></div><div><h2 className="text-lg font-bold">Información académica</h2><p className="mt-1 text-sm text-muted">Campos opcionales, visibles en tu perfil público.</p></div></div>
        <div className="grid gap-4 sm:grid-cols-2"><label className="min-w-0 text-sm font-semibold">Carrera o programa<input className={fieldClass} maxLength={120} value={fields.publicProgram} disabled={busy} onChange={e=>update('publicProgram',e.target.value)} placeholder="Ej. Ingeniería de Sistemas"/><span className="mt-1 block text-right text-xs font-normal text-muted">{fields.publicProgram.length}/120</span></label><label className="min-w-0 text-sm font-semibold">Facultad<input className={fieldClass} maxLength={120} value={fields.publicFaculty} disabled={busy} onChange={e=>update('publicFaculty',e.target.value)} placeholder="Ej. Facultad de Ingeniería"/><span className="mt-1 block text-right text-xs font-normal text-muted">{fields.publicFaculty.length}/120</span></label></div>
        <div className="flex items-start gap-3 border-t border-border pt-5"><div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent"><UserRound className="size-5"/></div><div><h2 className="text-lg font-bold">Sobre ti</h2><p className="mt-1 text-sm text-muted">Presenta tus intereses, conocimientos o experiencia a la comunidad.</p></div></div>
        <label className="block text-sm font-semibold">Biografía<textarea className={`${fieldClass} min-h-36 resize-y`} rows={5} maxLength={1000} value={fields.bio} disabled={busy} onChange={e=>update('bio',e.target.value)} placeholder="Cuéntale a la comunidad qué haces y qué te interesa."/><span className="mt-1 block text-right text-xs font-normal text-muted">{fields.bio.length}/1000</span></label>
        <div className="flex items-start gap-3 rounded-xl bg-accent p-4 text-sm text-accent-foreground"><ShieldCheck className="size-5 shrink-0"/><p><strong>Información pública.</strong> No incluyas teléfonos, direcciones, documentos de identidad ni otros datos privados. Para cambiar tu nombre o correo, usa <Link href="/mi-cuenta/configuracion" className="font-semibold underline underline-offset-2">Configuración y seguridad</Link>.</p></div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><p role="status" className="text-sm text-muted">{dirty?'Tienes cambios sin guardar.':'Información guardada.'}</p><div className="flex flex-wrap gap-2"><Button variant="outline" disabled={busy||!dirty} onClick={()=>setFields(saved)}><RotateCcw className="size-4"/> Descartar cambios</Button><Button type="submit" disabled={busy||!dirty}><Save className="size-4"/>{active==='save'?'Guardando…':'Guardar perfil'}</Button></div></div>
      </form>
    </div>
    <aside className="min-w-0 space-y-5">
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm" aria-label="Vista previa del perfil público">
        <div className="relative overflow-hidden bg-secondary px-5 pb-14 pt-5 text-white"><div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-24 size-64 rounded-full border-[28px] border-primary/20"/><p className="relative flex items-center gap-2 text-sm font-bold"><Eye className="size-5 text-primary"/> Vista previa del perfil</p></div>
        <div className="relative space-y-4 px-5 pb-5"><div className="-mt-10"><Avatar id={id} name={name} avatarKey={avatarKey} large/></div><div><h2 className="wrap-anywhere text-xl font-bold">{name}</h2><p className="mt-1 wrap-anywhere text-sm text-muted">{[preview.publicProgram,preview.publicFaculty].filter(Boolean).join(' · ')||'Comunidad universitaria'}</p></div><div className="rounded-xl bg-background p-4"><h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Sobre mí</h3><p className="whitespace-pre-wrap wrap-anywhere text-sm leading-relaxed">{preview.bio||'Tu biografía aparecerá aquí.'}</p></div><p className="text-xs text-muted">{dirty?'La vista previa incluye cambios de texto aún no guardados.':'Así se presenta tu información básica.'} {selected?'La fotografía seleccionada se muestra arriba y debe guardarse por separado.':''}</p><Link href={`/perfil/${id}`} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Ver perfil público <ExternalLink className="size-4"/></Link></div>
      </section>
      <section className={`${panel} space-y-4`}><div className="flex items-center justify-between gap-3"><h2 className="font-bold">Completa tu perfil</h2><span className="text-xl font-bold tabular-nums">{completion.percent}%</span></div><div role="progressbar" aria-label="Información opcional guardada" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completion.percent} className="h-2.5 overflow-hidden rounded-full bg-background"><div className="h-full rounded-full bg-primary transition-[width]" style={{width:`${completion.percent}%`}}/></div><ul className="space-y-3">{completion.items.map(item=><li key={item.label} className="flex items-center gap-2 text-sm">{item.done?<CheckCircle2 className="size-5 text-success"/>:<Circle className="size-5 text-muted"/>}<span className={item.done?'font-medium':'text-muted'}>{item.label}</span><span className="sr-only">{item.done?' completado':' pendiente'}</span></li>)}</ul><p className="text-xs text-muted">{completion.completed} de 4 elementos opcionales guardados. No es una verificación de identidad ni un requisito para comprar o vender.</p></section>
      <Link href="/mi-cuenta/configuracion" className={`${panel} flex items-center gap-3 transition hover:border-primary-hover hover:bg-accent`}><Settings className="size-6 shrink-0"/><span className="min-w-0 flex-1"><span className="block font-bold">Configuración y seguridad</span><span className="mt-1 block text-xs text-muted">Nombre, correo, contraseña y sesiones.</span></span><ExternalLink className="size-4 shrink-0"/></Link>
    </aside>
  </div>;
}
