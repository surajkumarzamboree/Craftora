import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/authContext';
import { CartProvider } from '@/context/cartContext';
import { QueryProvider } from '@/context/queryClient';
import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/commerce/CartDrawer';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'Craftora | Handcrafted Indian Products & Artisan Marketplace',
  description: 'Discover authentic handmade ceramics, handloom textiles, brassware, and artisan treasures crafted with tradition across India.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-brand-warm-ivory text-brand-text-primary antialiased flex flex-col justify-between">
        <QueryProvider>
          <AuthProvider>
            <CartProvider>
              <div>
                <AnnouncementBar />
                <Header />
                <main className="min-h-[calc(100vh-280px)]">{children}</main>
              </div>
              <Footer />
              <CartDrawer />
              <Toaster position="top-right" richColors closeButton />
            </CartProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
