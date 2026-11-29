import type { Metadata } from 'next';
import { Suspense } from 'react';
import { siteOrigin } from '@/config/seo';
import { AnalyticsTracker } from '@/features/analytics/Tracker';
import { Inter } from 'next/font/google';

import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { siteConfig } from '@/config/site';

import { FeedbackProvider } from '@/components/providers/FeedbackProvider';

import { ShoppingProvider } from '@/features/shopping/ShoppingProvider';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  ...(siteOrigin ? {metadataBase:new URL(siteOrigin)} : {}),
  title: {
    default: `${siteConfig.name} | Marketplace universitario`,
    template: `%s | ${siteConfig.name}`,
  },

  description: siteConfig.description,

  applicationName: siteConfig.name,

  category: 'e-commerce',

  openGraph: {
    type: 'website',
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: `${siteConfig.name} | Marketplace universitario`,
    description: siteConfig.description,
  },

  robots: {
    index: false,
    follow: false,
  },
};

interface RootLayoutProps {
  readonly children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang={siteConfig.language}>
      <body className={`${inter.variable} flex min-h-screen flex-col antialiased`}>
        <FeedbackProvider>
          <ShoppingProvider>
        <a
          href="#main-content"
          className="sr-only z-50 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
        >
          Saltar al contenido principal
        </a>

        <Header />

        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>

        <Footer />
        <Suspense fallback={null}><AnalyticsTracker/></Suspense>
        </ShoppingProvider>
        </FeedbackProvider>
      </body>
    </html>
  );
}
