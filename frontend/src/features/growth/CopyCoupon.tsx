 'use client';
import {Copy} from 'lucide-react';
import {useToast} from '@/components/providers/FeedbackProvider';
export function CopyCoupon({code}:{code:string}){const toast=useToast();return <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(code);toast.success('Código copiado.');}catch{toast.error('Selecciona el código y cópialo manualmente.');}}} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold hover:bg-accent"><Copy className="size-4"/> Copiar código</button>;}
