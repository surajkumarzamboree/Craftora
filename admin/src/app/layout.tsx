import type { Metadata } from 'next';
import './globals.css';
import { QueryProvider } from '@/providers/QueryProvider';
import { AuthProvider } from '@/features/auth/authContext';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'Craftora — Admin Operations',
  description: 'Operations and Management Console for Craftora Handmade Marketplace',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-brand-dashboard-bg text-brand-text-primary selection:bg-brand-primary-soft selection:text-brand-primary">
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
