import type { Metadata } from 'next';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { legalDocuments, legalVersions } from '@/features/legal/service';

import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { AuthForm } from '@/features/auth/components/AuthForm';

export const metadata: Metadata = {
  title: 'Crear cuenta',
  description:
    'Regístrate en UniMarket y comienza a comprar, vender y compartir recursos académicos.',
  robots: {
    index: false,
    follow: false,
  },
};

type Props={searchParams:Promise<{ref?:string|string[]}>};
async function RegistrationForm({searchParams}:Props){
  await connection();
  const docs=await legalDocuments();
  const {ref}=await searchParams;
  return <AuthForm mode="register" legalVersions={docs?legalVersions(docs):undefined} initialReferral={typeof ref==='string'?ref.slice(0,40):''}/>;
}
export default function RegisterPage(props:Props) {
  return (
    <AuthLayout title="Crear cuenta" description="Únete a la comunidad universitaria de UniMarket.">
      <Suspense fallback={<p role="status" className="text-sm text-muted">Cargando formulario…</p>}><RegistrationForm {...props}/></Suspense>
    </AuthLayout>
  );
}
