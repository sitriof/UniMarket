import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, FolderOpen, Package, Plus } from 'lucide-react';

type Mode = 'create' | 'edit' | 'files';
export function PublicationHeader({ mode }: { mode: Mode }) {
  const files = mode === 'files';
  const editing = mode === 'edit';
  const Icon = files ? FolderOpen : editing ? Package : Plus;
  return <div className="mb-6 space-y-4">
    <Link href="/mi-cuenta/publicaciones" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Mis publicaciones</Link>
    <header className="relative overflow-hidden rounded-3xl bg-secondary p-6 text-white sm:p-9">
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-28 size-80 rounded-full border-[32px] border-primary/20"/>
      <div className="relative flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground sm:size-14"><Icon className="size-7"/></div>
          <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-widest text-primary">Centro de publicaciones</p><h1 className="mt-1 text-3xl font-bold sm:text-4xl">{files?'Fotografías y archivos':editing?'Editar publicación':'Publicar producto'}</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-300">{files?'Completa o consulta los archivos de tu producto.':editing?'Actualiza la información de tu producto y mejora su presentación.':'Comparte tus materiales y conocimientos con la comunidad universitaria.'}</p></div>
        </div>
        <Link href="/informacion/uso-aceptable" className="relative inline-flex min-h-11 items-center rounded-xl border border-white/30 px-4 text-sm font-semibold hover:bg-white/10">Qué puedes publicar</Link>
      </div>
    </header>
    {!editing&&<ol aria-label="Etapas de publicación" className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-2xl border border-border bg-surface p-3 shadow-sm sm:gap-4 sm:p-4">
      <li aria-current={!files?'step':undefined} className="flex min-w-0 items-center gap-2 sm:gap-3"><span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${files?'bg-success-background text-success-foreground':'bg-primary text-primary-foreground'}`}>{files?<CheckCircle2 className="size-5"/>:<FileText className="size-5"/>}</span><div><p className="text-xs text-muted">Paso 1</p><p className="text-sm font-bold">Información</p><p className="hidden text-xs text-muted sm:block">Datos comerciales</p></div></li>
      <li aria-hidden="true"><ArrowRight className="size-4 text-muted"/></li>
      <li aria-current={files?'step':undefined} className="flex min-w-0 items-center gap-2 sm:gap-3"><span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${files?'bg-primary text-primary-foreground':'bg-background text-muted'}`}><FolderOpen className="size-5"/></span><div><p className="text-xs text-muted">Paso 2</p><p className="text-sm font-bold">Archivos</p><p className="hidden text-xs text-muted sm:block">Fotos y recursos</p></div></li>
    </ol>}
  </div>;
}
