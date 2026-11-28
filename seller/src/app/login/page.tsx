'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/authContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { toast } from 'sonner';
import { Store, Sparkles, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login({ email, password });
      toast.success('Welcome back to your Artisan Studio!');
      router.push('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || 'Login failed. Please verify credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-brand-warm-ivory flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto h-12 w-12 rounded-xl bg-brand-primary flex items-center justify-center text-white shadow-md">
          <Store className="h-6 w-6 text-brand-surface" />
        </div>
        <h2 className="mt-4 text-3xl font-serif font-bold tracking-tight text-brand-text-primary">
          Craftora Seller Studio
        </h2>
        <p className="mt-2 text-sm text-brand-text-secondary">
          Sign in to manage your handmade inventory, orders, and workshop.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="p-8 shadow-sm border-brand-border">
          {error && (
            <div className="mb-5 rounded border border-state-error/30 bg-state-error-soft p-3 text-xs text-state-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="artisan@craftora.in"
              autoComplete="email"
            />

            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />

            <Button type="submit" variant="primary" className="w-full mt-2" isLoading={isLoading}>
              Sign In to Studio <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </form>

          {/* Demo Login Quick Fill */}
          <div className="mt-6 pt-6 border-t border-brand-border">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-text-muted mb-2 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-brand-accent" /> Quick Fill Demo Sellers
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleQuickFill('priya.sharma@craftora.com', 'Seller@Craftora2026!')}
                className="w-full text-left p-2.5 rounded border border-brand-border hover:border-brand-primary bg-brand-surface-muted/40 text-xs flex items-center justify-between transition-colors"
              >
                <div>
                  <span className="font-semibold text-brand-text-primary block">Priya Sharma (Mitti & Fire)</span>
                  <span className="text-[11px] text-brand-text-muted">priya.sharma@craftora.com</span>
                </div>
                <span className="text-[10px] bg-state-success-soft text-state-success font-medium px-1.5 py-0.5 rounded">
                  Approved
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('meera.joshi@craftora.com', 'Seller@Craftora2026!')}
                className="w-full text-left p-2.5 rounded border border-brand-border hover:border-brand-primary bg-brand-surface-muted/40 text-xs flex items-center justify-between transition-colors"
              >
                <div>
                  <span className="font-semibold text-brand-text-primary block">Meera Joshi (Dhaga Textiles)</span>
                  <span className="text-[11px] text-brand-text-muted">meera.joshi@craftora.com</span>
                </div>
                <span className="text-[10px] bg-state-warning-soft text-state-warning font-medium px-1.5 py-0.5 rounded">
                  Pending
                </span>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-brand-text-secondary">
            <span>New artisan to Craftora? </span>
            <Link href="/register" className="font-semibold text-brand-primary hover:underline">
              Register your craft shop
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
