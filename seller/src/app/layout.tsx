import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/authContext';
import { QueryProvider } from '@/context/queryClient';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'Craftora Seller Studio | Artisan Dashboard',
  description: 'Manage your handcrafted inventory, line-item order fulfillment, and artisan earnings.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-brand-warm-ivory text-brand-text-primary antialiased">
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster position="top-right" richColors closeButton />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
