import { Suspense } from 'react';
import { connection } from 'next/server';
import { Container } from '@/components/ui/Container';
import { publicMetadata } from '@/config/seo';
import { WebsiteStructuredData } from '@/components/seo/StructuredData';
import { siteConfig } from '@/config/site';
import { Hero } from '@/features/home/components/Hero';
import { CategorySection } from '@/features/home/components/CategorySection';
import { RecentProducts } from '@/features/home/components/RecentProducts';
import { TutoringSection } from '@/features/home/components/TutoringSection';
import { CommunitySection } from '@/features/home/components/CommunitySection';
import { PromotionCards } from '@/features/growth/PromotionCards';
import { PublicCoupons } from '@/features/growth/PublicCoupons';
export const metadata=publicMetadata('/', 'Marketplace universitario en Cartagena', `Proyecto académico ${siteConfig.name}: apuntes, guías, productos y tutorías entre estudiantes de la Universidad de Cartagena. Pagos simulados.`);

async function HomePromotions(){await connection();return <><PublicCoupons home/><PromotionCards home/></>;}
function Loading({label,count=4,tall=false}:{label:string;count?:number;tall?:boolean}){return <Container className="py-7 sm:py-10"><div role="status" className="space-y-4"><span className="sr-only">{label}</span><div className="h-8 w-52 rounded-lg bg-border motion-safe:animate-pulse"/><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{Array.from({length:count},(_,i)=><div key={i} className={`rounded-2xl border border-border bg-surface motion-safe:animate-pulse ${tall?'h-80':'h-32'}`}/>)}</div></div></Container>;}
export default function HomePage(){return <>
  <WebsiteStructuredData/>
  <Hero/>
  <Suspense fallback={<Loading label="Cargando categorías"/>}><CategorySection/></Suspense>
  <Suspense fallback={null}><HomePromotions/></Suspense>
  <Suspense fallback={<Loading label="Cargando productos" tall/>}><RecentProducts/></Suspense>
  <Suspense fallback={<Loading label="Cargando tutorías" tall/>}><TutoringSection/></Suspense>
  <CommunitySection/>
</>;}
