import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { getCurrentUser } from '@/features/auth/services/session.service';
import { purchases } from '@/features/orders/purchases';
import { PurchaseHistory } from '@/features/orders/PurchaseHistory';
import { orderDate, deliveryLabels } from '@/features/orders/labels';
import { bookingLabels, type PurchaseSummary } from '@/features/orders/purchase-display';
export const metadata: Metadata = { title: 'Mis compras', robots: { index: false, follow: false } };
async function Content() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect('/iniciar-sesion');
  const orders: PurchaseSummary[] = (await purchases(user.id)).map(o=>({
    id:o.id, reference:o.reference, status:o.status, totalAmount:o.totalAmount, discountAmount:o.discountAmount, couponCode:o.couponCode, createdAt:o.createdAt.toISOString(), paymentStatus:o.payments[0]?.status??null,
    entries:[...o.items.map(i=>({id:i.id,title:i.productTitle,type:i.productType,imageId:i.product.moderatedAt?null:i.product.images[0]?.id??null,counterpart:i.seller.name,detail:`${i.quantity} ${i.quantity===1?'unidad':'unidades'} · ${i.productType==='DIGITAL'&&i.deliveryStatus==='DELIVERED'?'Descarga iniciada':deliveryLabels[i.deliveryStatus]}`})),...o.bookings.map(b=>({id:b.id,title:b.titleSnapshot||b.service.title,type:'TUTORING' as const,imageId:null,counterpart:b.service.tutor.name,detail:`${orderDate(b.startsAt)} · ${bookingLabels[b.status]}`}))],
  }));
  return <PurchaseHistory orders={orders}/>;
}
export default function Page(){return <Container className="space-y-5 py-8 sm:py-10"><Link href="/mi-cuenta" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-foreground"><ArrowLeft className="size-4"/> Mi cuenta</Link><Suspense fallback={<div role="status" className="min-h-80 rounded-3xl border border-border bg-surface p-8 text-muted">Cargando compras…</div>}><Content/></Suspense></Container>;}
