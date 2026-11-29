import {Suspense} from 'react';
import {redirect} from 'next/navigation';
import {connection} from 'next/server';
import {Container} from '@/components/ui/Container';
import {getCurrentUser} from '@/features/auth/services/session.service';
import {mine} from '@/features/tutoring/service';
import {tutorBookings} from '@/features/tutoring/bookings';
import {Manage} from '@/features/tutoring/Manage';
import type {Service,Reservation} from '@/features/tutoring/dashboard-model';
export const metadata={title:'Mis tutorías',robots:{index:false,follow:false}};
async function Content(){
  await connection();
  const user=await getCurrentUser();if(!user)redirect('/iniciar-sesion');
  const [list,bookings]=await Promise.all([mine(user.id),tutorBookings(user.id)]);
  const services:Service[]=list.map(s=>({id:s.id,title:s.title,description:s.description,hourlyPrice:s.hourlyPrice,modality:s.modality,isActive:s.isActive,moderated:!!s.moderatedAt,openActivity:s._count.bookings>0,subject:s.subject,knowledgeArea:s.knowledgeArea,academicProgram:s.academicProgram,subjectName:s.subjectName,topics:s.topics,slots:s.slots.map(t=>({id:t.id,startsAt:t.startsAt.toISOString(),endsAt:t.endsAt.toISOString(),bookings:t.bookings}))}));
  const reservations:Reservation[]=bookings.map(b=>({id:b.id,orderId:b.orderId,slotId:b.slotId,serviceId:b.serviceId,startsAt:b.startsAt.toISOString(),endsAt:b.endsAt.toISOString(),status:b.status,title:b.titleSnapshot||b.service.title,modality:b.modalitySnapshot||b.service.modality,amount:b.amount,sellerNetAmount:b.sellerNetAmount,commissionAmount:b.commissionAmount,sellerProcessingFee:b.sellerProcessingFee,student:{id:b.student.id,name:b.student.name,active:b.student.status==='ACTIVE',avatarKey:b.student.status==='ACTIVE'?b.student.avatarKey:null,publicProgram:b.student.status==='ACTIVE'?b.student.publicProgram:null},orderStatus:b.order?.status??null}));
  return <Manage services={services} bookings={reservations} tutorId={user.id} now={new Date().toISOString()}/>;
}
export default function Page(){return <Container className="py-8 sm:py-10"><Suspense fallback={<div role="status" className="min-h-[500px] space-y-4"><div className="h-48 rounded-3xl bg-secondary"/><div className="grid gap-3 sm:grid-cols-4">{[0,1,2,3].map(i=><div key={i} className="h-28 rounded-2xl border border-border bg-surface motion-safe:animate-pulse"/>)}</div><p className="text-center text-muted">Cargando tutorías…</p></div>}><Content/></Suspense></Container>;}
