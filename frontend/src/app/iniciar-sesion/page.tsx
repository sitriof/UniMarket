import type { Metadata } from 'next';

import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { AuthForm } from '@/features/auth/components/AuthForm';

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  description: 'Accede a tu cuenta de UniMarket.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <AuthLayout title="Iniciar sesión" description="Bienvenido nuevamente a UniMarket.">
      <AuthForm mode="login" />
    </AuthLayout>
  );
}
