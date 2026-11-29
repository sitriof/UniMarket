import {Suspense} from 'react';
import {connection} from 'next/server';
import {publicMetadata} from '@/config/seo';
import {PromotionCards} from '@/features/growth/PromotionCards';
import {PublicCoupons} from '@/features/growth/PublicCoupons';
export const metadata=publicMetadata('/promociones','Promociones UniMarket','Conoce las campañas y novedades vigentes de nuestra comunidad universitaria.');
async function Content(){await connection();return <><PublicCoupons/><PromotionCards/></>;}
export default function Page(){return <Suspense fallback={<p className="py-8 text-center text-muted" role="status">Cargando promociones…</p>}><Content/></Suspense>;}
