import { Suspense } from 'react';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, FileText, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { prisma } from '@/lib/prisma';
import { informationPages } from '@/config/legal';

export const metadata={title:'Centro de información',robots:{index:false,follow:true}};
function documentBlocks(content:string){
  return content.split(/\r?\n/).reduce<{heading?:string;lines:string[]}[]>((blocks,line)=>{
    if(line.startsWith('## '))blocks.push({heading:line.slice(3),lines:[]});
    else {if(!blocks.length)blocks.push({lines:[]});blocks[blocks.length-1].lines.push(line);}
    return blocks;
  },[]);
}
async function Content({params}:{params:Promise<{slug:string}>}){
  await connection();const {slug}=await params;
  if(slug.length>80||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))notFound();
  const known=informationPages.find(p=>p.slug===slug);
  const page=await prisma.contentPage.findFirst({where:{slug,isPublished:true},select:{title:true,content:true,version:true,updatedAt:true}});
  if(!page&&!known)notFound();
  return <Container className="space-y-6 py-8 sm:py-12">
    <Link href="/" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-semibold hover:bg-accent"><ArrowLeft className="size-4"/>Volver al inicio</Link>
    <header className="relative overflow-hidden rounded-3xl bg-secondary p-6 text-white shadow-sm sm:p-10"><div aria-hidden="true" className="absolute -right-16 -top-28 size-80 rounded-full border-[28px] border-primary/20"/><div className="relative max-w-3xl space-y-3"><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-primary"><BookOpen className="size-4"/> CENTRO DE INFORMACIÓN</span><h1 className="text-3xl font-bold sm:text-4xl">{page?.title??known?.title}</h1>{known&&<p className="text-gray-300">{known.description}</p>}{page&&<p className="text-sm text-gray-300">Versión {page.version} · Actualizado {page.updatedAt.toLocaleDateString('es-CO',{timeZone:'America/Bogota'})}</p>}</div></header>
    <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
      <nav aria-label="Documentos informativos" className="space-y-1 rounded-2xl border border-border bg-surface p-3 shadow-sm"><h2 className="px-3 py-2 font-bold">Información de UniMarket</h2>{informationPages.map(p=><Link key={p.slug} href={`/informacion/${p.slug}`} aria-current={p.slug===slug?'page':undefined} className={`flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${p.slug===slug?'bg-primary text-primary-foreground':'text-foreground hover:bg-accent'}`}><FileText className="size-4 shrink-0"/><span className="flex-1">{p.title}</span>{p.slug===slug&&<ArrowRight className="size-4"/>}</Link>)}</nav>
      <article className="min-w-0 space-y-6 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8"><div className="flex items-start gap-3 rounded-xl bg-accent p-4 text-accent-foreground"><ShieldCheck className="size-6 shrink-0"/><div><p className="font-bold">Proyecto académico · Sandbox</p><p className="text-sm">Operaciones simuladas. Los documentos deben revisarse antes de cualquier lanzamiento comercial real.</p></div></div>{page?documentBlocks(page.content).map((b,i)=><section key={i} className="space-y-3 border-b border-border pb-5 last:border-0 last:pb-0">{b.heading&&<h2 className="text-xl font-bold">{b.heading}</h2>}<p className="whitespace-pre-wrap wrap-anywhere leading-relaxed text-muted">{b.lines.join('\n').trim()}</p></section>):<p className="text-muted">Contenido aún no disponible.</p>}</article>
    </div>
  </Container>;
}
export default function InformationPage({params}:{params:Promise<{slug:string}>}){return <section className="bg-background"><Suspense fallback={<Container className="py-10">Cargando contenido…</Container>}><Content params={params}/></Suspense></section>;}
