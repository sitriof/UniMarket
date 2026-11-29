import { Recognition } from '@/features/growth/Recognition';
import { ProductBreadcrumbStructuredData } from '@/components/seo/StructuredData';
import { ReportEntry } from '@/features/community/ReportEntry';
import { productRating, productReviews, sellerRating } from '@/features/reviews/service';
import { Rating, ReviewList } from '@/features/reviews/Rating';
import { prisma } from '@/lib/prisma';
import { Avatar } from '@/features/profiles/Avatar';
import { ArrowRight, ArrowLeft, ChevronRight, Store, BookOpen, FileText, Star, Flag, Package, GraduationCap } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCategoryById } from '../services/marketplace.service';
import { publicProductWhere } from '../services/catalog.service';
import type { Product } from '../types/marketplace';
import { ProductGallery } from './ProductGallery';
import { ProductPurchasePanel } from './ProductPurchasePanel';
import { ProductSpecifications } from './ProductSpecifications';
import { RelatedProducts } from './RelatedProducts';

interface ProductDetailsProps { readonly product:Product }
const panel='rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7';
export async function ProductDetails({product}:ProductDetailsProps){
  const [category,rating,reviews,record]=await Promise.all([
    getCategoryById(product.categoryId),productRating(product.id),productReviews(product.id),
    prisma.product.findFirst({where:{AND:[publicProductWhere,{id:product.id}]},select:{sellerId:true,seller:{select:{id:true,name:true,avatarKey:true,publicProgram:true,publicFaculty:true}}}}),
  ]);
  if(!record)notFound();
  const seller=await sellerRating(record.sellerId);
  const academic=product.academic;
  const hasAcademic=!!(academic?.faculty||academic?.programs?.length||academic?.subject||academic?.topics?.length||academic?.recommendedSemester!==undefined);
  return <div className="space-y-6 sm:space-y-8">
    <ProductBreadcrumbStructuredData slug={product.slug} title={product.title}/>
    <nav aria-label="Ruta de navegación" className="space-y-3"><Link href="/productos" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Volver al catálogo</Link><ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm"><li><Link href="/" className="text-muted hover:underline">Inicio</Link></li><li aria-hidden><ChevronRight className="size-4 text-muted"/></li><li><Link href="/productos" className="text-muted hover:underline">Productos</Link></li>{category&&<><li aria-hidden><ChevronRight className="size-4 text-muted"/></li><li><Link href={`/productos?categoria=${encodeURIComponent(category.slug)}`} className="text-muted hover:underline">{category.name}</Link></li></>}<li aria-hidden><ChevronRight className="size-4 text-muted"/></li><li aria-current="page" className="min-w-0 font-medium wrap-anywhere">{product.title}</li></ol></nav>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] xl:gap-8">
      <div className="min-w-0 space-y-4">
        <ProductGallery key={product.id} images={product.images} title={product.title} type={product.type} fileFormat={product.type==='digital'?product.fileFormat:undefined}/>
        {hasAcademic&&<section className={`${panel} space-y-3`}><div className="flex items-center gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent"><GraduationCap className="size-5"/></div><div><h2 className="font-bold">Enfoque académico</h2><p className="text-xs text-muted">Información indicada por el vendedor</p></div></div>{academic?.subject&&<p className="wrap-anywhere font-semibold">{academic.subject}</p>}{(academic?.faculty||!!academic?.programs?.length)&&<p className="wrap-anywhere text-sm text-muted">{[academic.faculty,...(academic.programs??[])].filter(Boolean).join(' · ')}</p>}{academic?.recommendedSemester!==undefined&&<p className="text-sm text-muted">Semestre recomendado: {academic.recommendedSemester}</p>}{!!academic?.topics?.length&&<div className="flex flex-wrap gap-2">{academic.topics.map((topic,i)=><span key={`${topic}-${i}`} className="max-w-full rounded-lg bg-accent px-3 py-1.5 text-xs font-medium wrap-anywhere">{topic}</span>)}</div>}</section>}
        <section id="vendedor" aria-labelledby="seller-heading" className={`${panel} scroll-mt-6 space-y-4`}><p id="seller-heading" className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted"><Store className="size-4"/> Comunidad UniMarket · Vendedor</p><div className="flex flex-wrap items-center gap-3"><Avatar {...record.seller}/><div className="min-w-0 flex-1 space-y-2"><h2 className="wrap-anywhere text-lg font-bold">{record.seller.name}</h2>{(record.seller.publicProgram||record.seller.publicFaculty)&&<p className="wrap-anywhere text-xs text-muted">{[record.seller.publicProgram,record.seller.publicFaculty].filter(Boolean).join(' · ')}</p>}<Recognition userId={record.sellerId} role="SELLER" average={seller._avg.rating} count={seller._count.rating}/></div></div><div className="rounded-xl bg-background p-3"><Rating average={seller._avg.rating} count={seller._count.rating} label="Reputación del vendedor"/></div><Link href={`/perfil/${record.sellerId}`} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold hover:border-primary-hover hover:bg-accent">Ver perfil del vendedor <ArrowRight className="size-4"/></Link></section>
      </div>
      <div className="min-w-0"><ProductPurchasePanel product={product} category={category} sellerId={record.sellerId} rating={{average:rating._avg.rating,count:rating._count.rating}}/></div>
    </div>
    <nav aria-label="Información del producto" className="flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-3 shadow-sm">{[{id:'descripcion',label:'Descripción',Icon:BookOpen},{id:'caracteristicas',label:'Características',Icon:Package},{id:'opiniones',label:'Opiniones',Icon:Star},{id:'vendedor',label:'Vendedor',Icon:Store}].map(({id,label,Icon})=><a key={id} href={`#${id}`} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-background px-3 py-2 text-sm font-semibold hover:bg-accent"><Icon className="size-4 shrink-0"/>{label}</a>)}</nav>
    <section id="descripcion" aria-labelledby="product-description-heading" className={`${panel} scroll-mt-6 space-y-4`}><div className="flex items-center gap-3"><div className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent"><FileText className="size-5"/></div><div><h2 id="product-description-heading" className="text-xl font-bold">Descripción del producto</h2><p className="text-xs text-muted">Conoce lo que ofrece esta publicación.</p></div></div><p className="whitespace-pre-wrap wrap-anywhere leading-relaxed">{product.description}</p></section>
    <div id="caracteristicas" className="scroll-mt-6"><ProductSpecifications product={product}/></div>
    <section id="opiniones" aria-labelledby="reviews-heading" className={`${panel} scroll-mt-6 space-y-4`}><div className="flex items-center gap-3"><div className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent"><Star className="size-5"/></div><div><h2 id="reviews-heading" className="text-xl font-bold">Opiniones de compradores</h2><p className="text-xs text-muted">Valoraciones procedentes de operaciones verificadas.</p></div></div><div className="rounded-xl bg-background p-4"><Rating average={rating._avg.rating} count={rating._count.rating} label="Valoración del producto"/></div><ReviewList rows={reviews}/>{rating._count.rating>reviews.length&&<p className="text-xs text-muted">Mostrando las últimas {reviews.length} de {rating._count.rating} valoraciones.</p>}</section>
    <section aria-label="Reportar publicación" className="space-y-3"><p className="flex items-center gap-2 text-sm font-medium text-muted"><Flag className="size-4"/> ¿Detectaste un problema con esta publicación?</p><ReportEntry kind="PRODUCT" targetId={product.id} ownerId={record.sellerId}/></section>
    <RelatedProducts product={product}/>
  </div>;
}
