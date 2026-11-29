 'use client';
import {useState} from 'react';
import {Copy,Check,Link2} from 'lucide-react';
import {useToast} from '@/components/providers/FeedbackProvider';
export function Invite({code}:{code:string}){const [copied,setCopied]=useState('');const toast=useToast();
 async function copy(link:boolean){const value=link?`${window.location.origin}/registro?ref=${encodeURIComponent(code)}`:code;try{await navigator.clipboard.writeText(value);setCopied(link?'link':'code');toast.success('Copiado al portapapeles.');}catch{toast.error('No se pudo copiar. Selecciona el código y cópialo manualmente.');}}
 return <div className="space-y-3"><p className="text-sm font-semibold">Tu código personal</p><div className="rounded-xl border border-border bg-background p-4"><code className="block select-all break-all text-sm font-semibold sm:text-base">{code}</code></div><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>copy(true)} className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary-hover">{copied==='link'?<Check className="size-4"/>:<Link2 className="size-4"/>} Copiar enlace</button><button type="button" onClick={()=>copy(false)} className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-semibold hover:bg-accent">{copied==='code'?<Check className="size-4"/>:<Copy className="size-4"/>} Copiar código</button></div></div>;
}
