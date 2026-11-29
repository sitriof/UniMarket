import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { ArrowLeft, Package, Plus } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { prisma } from '@/lib/prisma';
import { expireOrders } from '@/features/orders/reservations';
import { PublicationsDashboard } from '@/features/marketplace/components/PublicationsDashboard';
import { openProductOrderWhere } from '@/features/marketplace/services/retirement-rules';
import type { Publication } from '@/features/marketplace/utils/publication-display';
export const metadata: Metadata = { title:'Mis publicaciones', robots:{index:false,follow:false} };
async function Content(){
  await connection();
  const user=await getCurrentUser();if(!user)redirect('/iniciar-sesion');
  await expireOrders();
  const products=await prisma.product.findMany({where:{sellerId:user.id,deletedAt:null},select:{id:true,title:true,slug:true,price:true,type:true,status:true,stock:true,createdAt:true,updatedAt:true,moderatedAt:true,fileFormat:true,
    category:{select:{name:true,isActive:true}},images:{select:{id:true},orderBy:{position:'asc'},take:1},_count:{select:{images:true,files:true,orderItems:{where:openProductOrderWhere}}},
    orderItems:{where:{order:{status:'PENDING_PAYMENT'}},select:{id:true},take:1}},orderBy:[{createdAt:'desc'},{id:'desc'}]});
  const rows:Publication[]=products.map(p=>({id:p.id,title:p.title,slug:p.slug,price:p.price,type:p.type,status:p.status,stock:p.stock,createdAt:p.createdAt.toISOString(),updatedAt:p.updatedAt.toISOString(),category:p.category.name,categoryActive:p.category.isActive,moderated:!!p.moderatedAt,imageId:p.images[0]?.id??null,imageCount:p._count.images,fileCount:p._count.files,fileFormat:p.fileFormat,pendingReservation:p.type==='PHYSICAL'&&p.orderItems.length>0,openActivity:p._count.orderItems>0}));
  return <PublicationsDashboard rows={rows}/>;
}
function Loading(){return <div role="status" className="space-y-5"><span className="sr-only">Cargando publicaciones…</span><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[1,2,3,4].map(i=><div key={i} className="h-32 rounded-2xl border border-border bg-surface motion-safe:animate-pulse"/>)}</div><div className="h-80 rounded-2xl border border-border bg-surface motion-safe:animate-pulse"/></div>;}
export default function PublicationsPage(){return <Container className="space-y-5 py-8 sm:py-10">
  <Link href="/mi-cuenta" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Mi cuenta</Link>
  <header className="relative overflow-hidden rounded-3xl bg-secondary p-6 text-white sm:p-9"><div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full border-[32px] border-primary/20"/><div className="relative flex flex-wrap items-center justify-between gap-5"><div className="flex min-w-0 items-start gap-4"><div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground sm:size-14"><Package className="size-7"/></div><div><p className="text-xs font-bold uppercase tracking-widest text-primary">Centro de publicaciones</p><h1 className="mt-1 text-3xl font-bold sm:text-4xl">Mis publicaciones</h1><p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-300">Administra tus productos, organiza tu inventario y prepara tus recursos digitales para la venta.</p></div></div><div className="flex flex-wrap gap-2"><Link href="/publicar" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"><Plus className="size-5"/> Publicar producto</Link><Link href="/mi-cuenta/ventas" className="inline-flex min-h-11 items-center rounded-xl border border-white/30 px-4 text-sm font-semibold hover:bg-white/10">Mis ventas</Link></div></div></header>
  <Suspense fallback={<Loading/>}><Content/></Suspense>
</Container>;}
