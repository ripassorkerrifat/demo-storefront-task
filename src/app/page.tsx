import { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { StorefrontWrapper } from '@/components/home/StorefrontWrapper';

export default function Home() {
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow">
        <Suspense fallback={
          <div className="py-20 text-center">Loading storefront...</div>
        }>
          <StorefrontWrapper />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}