'use client';

import { ChevronLeft, ChevronRight, FileText, ImageOff, Maximize2, X } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import type { ProductImage, ProductType } from '../types/marketplace';
import { galleryIndex } from '../utils/detail-display';

interface ProductGalleryProps {
  readonly images: readonly ProductImage[];
  readonly title: string;
  readonly type: ProductType;
  readonly fileFormat?: string;
}

function Photo({image,title,sizes,className}:{image:ProductImage;title:string;sizes:string;className?:string}) {
  const [failed,setFailed]=useState(false);
  return failed?<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center text-muted"><ImageOff className="size-8" aria-hidden/><span className="text-xs">Imagen no disponible</span></div>:<Image src={image.src} alt={title} fill unoptimized sizes={sizes} onError={()=>setFailed(true)} className={className??'object-contain p-4'}/>;
}
const arrow='flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-sm hover:bg-accent';
export function ProductGallery({images,title,type,fileFormat}:ProductGalleryProps){
  const [index,setIndex]=useState(0);
  const dialog=useRef<HTMLDialogElement>(null);
  const selectedIndex=galleryIndex(index,images.length);
  const selected=images[selectedIndex];
  const move=(delta:number)=>setIndex(i=>galleryIndex(i,images.length,delta));
  const digital=type==='digital';
  const open=()=>{if(selected&&dialog.current&&!dialog.current.open)dialog.current.showModal();};
  return <section aria-label={`Galería de imágenes de ${title}`} className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5"><span className="text-xs font-bold uppercase tracking-widest text-muted">Galería del producto</span><span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold">{digital?'Recurso digital':'Producto físico'}</span></div>
    <div className={'relative aspect-[4/3] overflow-hidden '+(digital?'bg-accent/60':'bg-background')}>
      {selected?<><button type="button" aria-label="Ampliar imagen seleccionada" onClick={open} className="absolute inset-0 size-full cursor-zoom-in"><Photo key={selected.src} image={selected} title={selected.alt||title} sizes="(max-width: 1023px) 100vw, 55vw" className="object-contain p-5 sm:p-8"/></button><button type="button" onClick={open} className="absolute right-3 top-3 flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-xs font-bold shadow-sm hover:bg-accent" aria-label="Abrir galería ampliada"><Maximize2 className="size-4"/><span className="hidden sm:inline">Ampliar</span></button>{images.length>1&&<><button type="button" aria-label="Foto anterior" onClick={()=>move(-1)} className={`${arrow} absolute left-3 top-1/2 -translate-y-1/2`}><ChevronLeft className="size-5"/></button><button type="button" aria-label="Foto siguiente" onClick={()=>move(1)} className={`${arrow} absolute right-3 top-1/2 -translate-y-1/2`}><ChevronRight className="size-5"/></button></>}<span aria-live="polite" className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-secondary/90 px-3 py-1.5 text-xs font-semibold text-white">{selectedIndex+1} / {images.length}</span></>:<div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">{digital?<><FileText className="size-24 text-secondary" strokeWidth={1.3}/><p className="text-2xl font-bold">{fileFormat??'Archivo digital'}</p><p className="text-sm text-muted">Recurso académico digital</p></>:<><ImageOff className="size-20 text-muted" strokeWidth={1.5}/><p className="text-sm text-muted">Fotografía no disponible</p></>}</div>}
    </div>
    {images.length>1&&<ul aria-label="Miniaturas" className="flex gap-2 overflow-x-auto p-4">{images.map((image,i)=><li key={`${image.src}-${i}`} className="shrink-0"><button type="button" aria-label={`Ver fotografía ${i+1}`} aria-pressed={selectedIndex===i} onClick={()=>setIndex(i)} className={`relative size-16 overflow-hidden rounded-xl border-2 bg-background sm:size-20 ${selectedIndex===i?'border-primary-hover ring-2 ring-primary/30':'border-border hover:border-muted'}`}><Photo key={image.src} image={image} title="" sizes="80px" className="object-contain p-1.5"/></button></li>)}</ul>}
    {selected&&<p className="border-t border-border px-4 py-3 text-xs text-muted">Selecciona una imagen para verla ampliada.</p>}
    <dialog ref={dialog} aria-label={`Fotografías de ${title}`} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}}} className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,1000px)] max-w-none overflow-auto rounded-2xl border border-border bg-surface p-0 text-foreground shadow-xl backdrop:bg-black/80">
      <div className="flex items-center justify-between gap-3 border-b border-border p-3 sm:p-4"><p className="min-w-0 truncate text-sm font-bold">{title}</p><button autoFocus type="button" aria-label="Cerrar galería" onClick={()=>dialog.current?.close()} className={arrow}><X className="size-5"/></button></div>
      {selected&&<div className="relative h-[min(66dvh,680px)] bg-background"><Photo key={selected.src} image={selected} title={selected.alt||title} sizes="94vw" className="object-contain p-3"/></div>}
      <div className="flex items-center justify-center gap-4 p-3"><button type="button" aria-label="Foto anterior" disabled={images.length<2} onClick={()=>move(-1)} className={`${arrow} disabled:opacity-40`}><ChevronLeft className="size-5"/></button><span aria-live="polite" className="text-sm font-semibold tabular-nums">{selected?selectedIndex+1:0} / {images.length}</span><button type="button" aria-label="Foto siguiente" disabled={images.length<2} onClick={()=>move(1)} className={`${arrow} disabled:opacity-40`}><ChevronRight className="size-5"/></button></div>
    </dialog>
  </section>;
}
