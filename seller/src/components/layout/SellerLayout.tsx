'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/authContext';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function SellerLayout({ children }: { children: React.ReactNode }) {
  const { user, sellerProfile, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-brand-warm-ivory">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-primary border-t-transparent" />
          <p className="text-sm font-medium text-brand-text-secondary">Loading Artisan Studio...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // If seller is not APPROVED and trying to access operational routes (products, orders, inventory)
  const isVerificationRestricted = sellerProfile?.verification_status !== 'APPROVED';
  const operationalRoutes = ['/products', '/inventory', '/orders', '/earnings'];
  const isAccessingOperational = operationalRoutes.some((route) => pathname.startsWith(route));

  if (isVerificationRestricted && isAccessingOperational) {
    router.push('/verification');
    return null;
  }

  return (
    <div className="flex min-h-screen bg-brand-warm-ivory text-brand-text-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
