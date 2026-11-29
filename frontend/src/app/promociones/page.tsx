import {Suspense} from 'react';
import {connection} from 'next/server';
import {publicMetadata} from '@/config/seo';
import {PromotionCards} from '@/features/growth/PromotionCards';
import {PublicCoupons} from '@/features/growth/PublicCoupons';
export const metadata=publicMetadata('/promociones','Promociones y cupones','Conoce las campañas, cupones y novedades de la comunidad universitaria en UniMarket. Beneficios de demostración, sin dinero real.');
async function Content(){await connection();return <><PublicCoupons/><PromotionCards/></>;}
export default function Page(){return <Suspense fallback={<p className="py-8 text-center text-muted" role="status">Cargando promociones…</p>}><Content/></Suspense>;}
